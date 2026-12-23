import { randomBytes } from 'node:crypto';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import helmet from 'helmet';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { Parcours } from '@metier/parcours.js';
import type { Rapporteur } from '@metier/rapporteur.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurRenduPage } from '@infra/enrichissement/adaptateurRenduPage.js';
import { PageIntrouvable } from '@infra/enrichissement/chargeurs.js';

import { AdaptateurJWT } from '../adaptateurJWT.js';
import { erreurPageNonTrouvée, erreurRenduPage } from '../erreurs.js';
import { detruisSession } from '../session.js';

const { JsonWebTokenError, TokenExpiredError } = jsonwebtoken;

type FonctionMiddleware = (requete: Request, reponse: Response, suite: NextFunction) => Promise<void>;

export type GestionnaireRequêtesComplémentaires = {
  attributionParcours: (parcours: Parcours) => FonctionMiddleware;
  attributionParcoursMesure: FonctionMiddleware;
  publieMesureConsultée: FonctionMiddleware;
};

export type Middleware = {
  interdisLaMiseEnCache: FonctionMiddleware;
  verifieJWT: FonctionMiddleware;
  verifieJWTNavigation: FonctionMiddleware;
  ajouteMethodeRendu: FonctionMiddleware;
  positionneLesCsp: () => FonctionMiddleware;
  ajouteUtilisateurARequete: (
    entrepotUtilisateur: EntrepotUtilisateur,
    adaptateurHachage: AdaptateurHachage
  ) => FonctionMiddleware;
  verifieModeMaintenance: FonctionMiddleware;
};

export const fabriqueMiddleware = ({
  adaptateurJWT,
  adaptateurEnvironnement,
  adaptateurRenduPage,
  rapporteur,
}: {
  adaptateurJWT: AdaptateurJWT;
  adaptateurEnvironnement: AdaptateurEnvironnement;
  adaptateurRenduPage: AdaptateurRenduPage;
  rapporteur: Rapporteur;
}): Middleware => {
  const portVite = adaptateurEnvironnement.vite.actif() ? adaptateurEnvironnement.vite.port() : undefined;

  const interdisLaMiseEnCache = async (_requete: Request, reponse: Response, suite: NextFunction) => {
    reponse.set({
      'cache-control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      pragma: 'no-cache',
      expires: '0',
      'surrogate-control': 'no-store',
    });
    suite();
  };

  const verifieJWT = async (
    requete: Request & { emailUtilisateurCourant?: string },
    reponse: Response,
    suite: NextFunction
  ) => {
    if (!requete.session?.token) {
      reponse.sendStatus(HttpStatusCode.Unauthorized);
      return;
    }

    try {
      const { email } = adaptateurJWT.decode(requete.session.token);
      requete.emailUtilisateurCourant = email;
      suite();
    } catch {
      reponse.sendStatus(HttpStatusCode.Unauthorized);
    }
  };

  const verifieJWTNavigation = async (requete: Request, reponse: Response, suite: NextFunction) => {
    const redirigeVersConnexion = () =>
      reponse.redirect(`/connexion?urlRedirection=${encodeURIComponent(requete.originalUrl)}`);

    if (!requete.session?.token) {
      redirigeVersConnexion();
      return;
    }

    try {
      adaptateurJWT.decode(requete.session.token);
      suite();
    } catch {
      redirigeVersConnexion();
    }
  };

  const sessionEstConnectee = (requête: Request): boolean => {
    const token = requête.session?.token;
    if (!token) return false;
    try {
      adaptateurJWT.decode(token);
      return true;
    } catch {
      return false;
    }
  };

  const ajouteMethodeRendu = async (requête: Request, reponse: Response, suite: NextFunction) => {
    const nonceAleatoire = randomBytes(16).toString('base64');
    reponse.locals.nonce = nonceAleatoire;
    reponse.envoiePage = async (slug, paramètres) => {
      try {
        const contenuPage = await adaptateurRenduPage.rend(
          slug,
          {
            location: new URL(adaptateurEnvironnement.urlBaseMSC() + requête.originalUrl),
            nonce: nonceAleatoire,
            origineVite: portVite ? `http://${requête.hostname}:${portVite}` : undefined,
            utilisateurConnecté: sessionEstConnectee(requête),
          },
          paramètres
        );
        reponse.type('html').send(contenuPage);
      } catch (erreur) {
        if (erreur instanceof PageIntrouvable && reponse.statusCode < 400) {
          await erreurPageNonTrouvée(reponse);
          return;
        }
        rapporteur.erreur(erreur, 'Erreur lors du rendu Svelte');
        await erreurRenduPage(reponse);
      }
    };
    await suite();
  };

  const positionneLesCsp = () => async (requete: Request, reponse: Response, suite: NextFunction) =>
    helmet({
      contentSecurityPolicy: {
        directives: {
          connectSrc: [
            "'self'",
            'https://stats.beta.gouv.fr',
            'https://sentry.incubateur.net',
            ...(portVite ? [`ws://${requete.hostname}:${portVite}`] : []),
          ],
          imgSrc: [
            "'self'",
            'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com',
            'https://storage.crisp.chat',
            adaptateurEnvironnement.urlCellar.ressourcesCyber(),
            'data:',
            'blob:',
          ],
          mediaSrc: [
            "'self'",
            'https://monservicesecurise-ressources.cellar-c2.services.clever-cloud.com',
            'https://ressources-mac.cellar-c2.services.clever-cloud.com',
            adaptateurEnvironnement.urlCellar.ressourcesCyber(),
          ],
          scriptSrc: [
            "'self'",
            ...(portVite ? [`'nonce-${reponse.locals.nonce}'`] : []),
            'https://stats.beta.gouv.fr',
            'https://browser.sentry-cdn.com',
          ],
          styleSrc: [
            "'self'",
            ...(portVite ? [`'unsafe-inline'`] : [`'nonce-${reponse.locals.nonce}'`]),
            'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com',
          ],
          'upgrade-insecure-requests': portVite ? null : [],
        },
      },
    })(requete, reponse, suite);

  const ajouteUtilisateurARequete =
    (entrepotUtilisateur: EntrepotUtilisateur, adaptateurHachage: AdaptateurHachage) =>
    async (requete: Request & { utilisateur?: Utilisateur | undefined }, reponse: Response, suite: NextFunction) => {
      if (!requete.session?.token) {
        suite();
        return;
      }
      try {
        adaptateurJWT.decode(requete.session?.token);
      } catch (e) {
        if (e instanceof TokenExpiredError) {
          detruisSession(requete, reponse);
          suite();
          return;
        }
        if (e instanceof JsonWebTokenError) {
          reponse.sendStatus(HttpStatusCode.Unauthorized);
          return;
        }
      }
      try {
        if (requete.session?.email) {
          const emailHache = adaptateurHachage.hache(requete.session.email);
          requete.utilisateur = await entrepotUtilisateur.parEmailHache(emailHache);
        }
        suite();
      } catch {
        reponse.sendStatus(HttpStatusCode.InternalServerError);
      }
    };

  const verifieModeMaintenance = async (_requete: Request, reponse: Response, suite: NextFunction) => {
    if (adaptateurEnvironnement.maintenance.actif()) {
      await reponse.status(HttpStatusCode.ServiceUnavailable).envoiePage('/maintenance');
    } else {
      suite();
    }
  };

  return {
    verifieJWT,
    verifieJWTNavigation,
    interdisLaMiseEnCache,
    ajouteMethodeRendu,
    positionneLesCsp,
    ajouteUtilisateurARequete,
    verifieModeMaintenance,
  };
};

export const filetRouteAsynchrone =
  (route: RequestHandler) => (requete: Request, reponse: Response, suite: NextFunction) => {
    Promise.resolve(route(requete, reponse, suite)).catch(suite);
  };
