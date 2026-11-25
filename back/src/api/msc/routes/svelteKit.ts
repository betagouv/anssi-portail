import { fileURLToPath } from 'node:url';
import express, { type Express, type RequestHandler } from 'express';

import type { ContexteMSC } from '@anssi-portail/msc/contexte';
import pages from '@anssi-portail/msc/pages.json' with { type: 'json' };

import { sessionAuthentifiée } from '@api/adaptateurJWT.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { previsionMaintenance } from '../../ressourceInfosSite.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';

export const pagesDuSitemapKit = Object.entries(pages).map(([url, page]) => ({
  url,
  modifiéLe: page.modifiéLe,
}));

const délègue: RequestHandler = async (req, res, next) => {
  const { handler } = await import('@anssi-portail/msc/handler');
  handler(req, res, next);
};

export const enregistreLesAssetsKit = (app: Express) => {
  const chemin = fileURLToPath(new URL('./client/_app', import.meta.resolve('@anssi-portail/msc/handler')));
  app.use(
    '/_app',
    express.static(chemin, {
      setHeaders: (res) => res.setHeader('Cache-Control', process.env.CACHE_CONTROL_FICHIERS_STATIQUES || 'no-store'),
    })
  );
};

export const enregistreSvelteKit = (app: Express, configuration: ConfigurationServeur) => {
  const chemins = Object.keys(pages).map((page) => '/' + page);
  app.get(
    [...chemins, ...chemins.map((chemin) => chemin + '/__data.json')],
    valideCorpsRequete(corpsVide),
    async (req, res, next) => {
      const chemin = req.path.replace(/\/+$/u, '');
      if (req.path !== chemin) return res.redirect(308, chemin + req.originalUrl.slice(req.path.length));
      const session = req.session;
      const authentifiée = sessionAuthentifiée(session?.token, configuration.adaptateurJWT);
      let profil: ReturnType<ContexteMSC['chargeProfilNavigation']>;

      const chargeProfilNavigation: ContexteMSC['chargeProfilNavigation'] = async () => {
        if (!authentifiée || !session?.email) return;
        const emailHaché = configuration.adaptateurHachage.hache(session.email);
        const utilisateur = await configuration.entrepotUtilisateur.parEmailHache(emailHaché);
        if (!utilisateur) return;
        const organisation = await utilisateur.organisation();
        return {
          prenom: utilisateur.prenom,
          nom: utilisateur.nom,
          estAgentAnssi: organisation.estAnssi(),
          codeActivite: organisation.codeActivite,
          codeRegion: await utilisateur.codeRegion(),
          parcoursSecurisation: { parcoursActuel: utilisateur.parcoursActuel() },
        };
      };
      const contexte: ContexteMSC = {
        chargeProfilNavigation: () => (profil ??= chargeProfilNavigation()),
        observatoireActivé: configuration.adaptateurEnvironnement.fonctionnalites.observatoire(),
        maintenance: previsionMaintenance(configuration.adaptateurEnvironnement),
        rapporteur: configuration.rapporteur,
        politiqueDeSécurité: String(res.getHeader('content-security-policy') ?? ''),
      };
      Object.assign(req, { msc: contexte });
      next();
    },
    délègue
  );
};
