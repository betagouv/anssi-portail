import { fileURLToPath } from 'node:url';
import express, { type Express, type RequestHandler } from 'express';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';
import pages from '@anssi-portail/msc/pages.json' with { type: 'json' };

import { calculeStatistiques } from '@metier/statistiques.js';
import { sessionAuthentifiée } from '@api/adaptateurJWT.js';

import { guidePresentation } from '../../../presentation/guides/guidePresentation.js';
import { annuaire } from '../../annuaire/annuaire.js';
import type { ConfigurationServeur } from '../../configurationServeur.js';
import { proConnect } from '../../oidc/proConnect.js';
import { previsionMaintenance } from '../../previsionMaintenance.js';
import { préparePageConnexion } from '../../ressourcePageConnexion.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { chargeObservatoire } from '../chargeObservatoire.js';
import { contenus } from '../contenus.js';
import { cheminsPublications, publications } from '../publications.js';

export const pagesDuSitemapKit = Object.entries(pages).map(([url, page]) => ({
  url,
  modifiéLe: 'modifiéLe' in page ? page.modifiéLe : undefined,
}));

export const enregistreLesAssetsKit = (app: Express) => {
  const chemin = fileURLToPath(new URL('./client/_app', import.meta.resolve('@anssi-portail/msc/handler')));
  app.use(
    '/_app',
    express.static(chemin, {
      setHeaders: (res) => res.setHeader('Cache-Control', process.env.CACHE_CONTROL_FICHIERS_STATIQUES || 'no-store'),
    })
  );
};

const canonique: RequestHandler = (req, res, next) => {
  const chemin = req.path.replace(/\/+$/u, '') || '/';
  if (req.path !== chemin) return res.redirect(308, chemin + req.originalUrl.slice(req.path.length));
  next();
};

export const délégationSvelteKit = (configuration: ConfigurationServeur) => {
  const contenusMSC = contenus(configuration);
  const publicationsMSC = publications(configuration);
  const annuaireMSC = annuaire(configuration.adaptateurRechercheEntreprise);
  const authentifieProConnect = proConnect(configuration);
  const délègue: RequestHandler = async (req, res, next) => {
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
      contenus: contenusMSC,
      publications: publicationsMSC,
      annuaire: annuaireMSC,
      proConnect: {
        commenceConnexion: configuration.adaptateurOIDC.genereDemandeAutorisation,
        commenceDéconnexion: () => configuration.adaptateurOIDC.genereDemandeDeconnexion(session?.AgentConnectIdToken),
        authentifie: async (url, état) => {
          const résultat = await authentifieProConnect(url, état);
          if (résultat.type === 'session') req.session = { ...session, ...résultat.session };
          return résultat.type === 'session' ? { type: 'session' } : résultat;
        },
        fermeSession: () => {
          req.session = null;
        },
      },
      sessionAuthentifiée: authentifiée,
      chargeProfilNavigation: () => (profil ??= chargeProfilNavigation()),
      espaceConnectéActivé: configuration.adaptateurEnvironnement.fonctionnalites.espaceConnecté(),
      observatoireActivé: configuration.adaptateurEnvironnement.fonctionnalites.observatoire(),
      chargeExigencesNis2: async () => {
        const exigences = await configuration.entrepotExigence.parReferentiel('NIS2');
        return exigences.map(({ reference, contenu, objectifSecurite, thematique, entitesCible }) => ({
          reference,
          contenu,
          objectifSecurite,
          thematique,
          entitesCible,
        }));
      },
      chargeStatistiques: () => calculeStatistiques(configuration),
      chargeSantéGuides: async () =>
        configuration.serviceSanteGuides.calculeSante(await configuration.entrepotGuide.tous()),
      chargeObservatoire: chargeObservatoire(configuration.serviceObservatoire),
      chargeGuidesCatalogue: async () =>
        (await configuration.entrepotGuide.tous()).filter((guide) => guide.estPublie()).map(guidePresentation(configuration.adaptateurEnvironnement)),
      chargeKitRelais: async () => {
        try {
          return await configuration.entrepôtArticle.kitRelais();
        } catch (erreur) {
          if (isAxiosError(erreur) && erreur.response?.status === HttpStatusCode.NotFound) return undefined;
          throw erreur;
        }
      },
      maintenance: previsionMaintenance(configuration.adaptateurEnvironnement),
      rapporteur: configuration.rapporteur,
      politiqueDeSécurité: String(res.getHeader('content-security-policy') ?? ''),
      statutRendu: res.statusCode,
    };
    Object.assign(req, { msc: contexte });
    const { handler } = await import('@anssi-portail/msc/handler');
    handler(req, res, next);
  };
  return délègue;
};

export const rendUnePageDeStatut =
  (délègue: RequestHandler, statut: HttpStatusCode.NotFound | HttpStatusCode.ServiceUnavailable): RequestHandler =>
  (requête, réponse, suite) => {
    requête.url = statut === HttpStatusCode.NotFound ? '/404.html' : '/maintenance';
    if (requête.method !== 'HEAD') requête.method = 'GET';
    réponse.status(statut);
    return délègue(requête, réponse, suite);
  };

export const enregistreConnexionSvelteKit = (app: Express, délègue: RequestHandler) => {
  app.get(
    ['/connexion', '/connexion/__data.json'],
    valideCorpsRequete(corpsVide),
    canonique,
    préparePageConnexion,
    délègue
  );
  app.get(
    /^\/oidc\/(?:connexion|deconnexion|apres-authentification|apres-deconnexion)\/?$/u,
    valideCorpsRequete(corpsVide),
    canonique,
    délègue
  );
};

export const enregistreSvelteKit = (app: Express, configuration: ConfigurationServeur, délègue: RequestHandler) => {
  const chemins = Object.keys(pages)
    .filter((page) => !['connexion', 'oidc/apres-authentification', '404.html', 'maintenance'].includes(page))
    .map((page) => '/' + page);
  const chargeAvantRendu = (chemins: string[], ...gestionnaires: RequestHandler[]) =>
    app.get(
      chemins.flatMap((chemin) => [chemin, chemin + '/__data.json']),
      valideCorpsRequete(corpsVide),
      canonique,
      configuration.middleware.verifieJWTNavigation,
      configuration.middleware.ajouteUtilisateurARequete(
        configuration.entrepotUtilisateur,
        configuration.adaptateurHachage
      ),
      ...gestionnaires,
      délègue
    );
  const { attributionParcours, attributionParcoursMesure, publieMesureConsultée } =
    configuration.gestionnairesRequêtesComplémentaires;
  chargeAvantRendu(['/modules/1'], attributionParcours('allégé'));
  chargeAvantRendu(['/parcours-complet', '/modules/:id'], attributionParcours('complet'));
  chargeAvantRendu(['/mesures/:id'], publieMesureConsultée, attributionParcoursMesure);

  // eslint-disable-next-line regles-eslint/route-sans-validation -- Les schémas sont appliqués par les handlers Kit.
  app.post(cheminsPublications, canonique, délègue);

  app.get(
    [
      ...chemins,
      /^\/{2,}$/u,
      '/robots.txt',
      '/llms.txt',
      '/api/statistiques',
      '/api/contacts',
      '/api/sante-guides',
      '/api/observatoire',
      /^\/(?:contacts|guides|financements|conseils-cyber)\/[^/]+(?:\/__data\.json)?\/?$/u,
      /^\/api\/annuaire\/(?:regions|departements|secteurs-activite|tranches-effectif|organisations)\/?$/u,
      ...chemins.map((chemin) => `${chemin === '/' ? '' : chemin}/__data.json`),
      /^\/(?:services|ressources|favoris-partages)\/[^/]+(?:\/__data\.json)?\/?$/u,
    ],
    valideCorpsRequete(corpsVide),
    canonique,
    délègue
  );
};
