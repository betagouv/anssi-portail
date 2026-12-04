import { NextFunction, Request, RequestHandler, Response } from 'express';
import helmet from 'helmet';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { Parcours } from '@metier/parcours.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';

import { AdaptateurJWT, sessionAuthentifiée } from '../adaptateurJWT.js';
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
  positionneLesCsp: () => FonctionMiddleware;
  ajouteUtilisateurARequete: (
    entrepotUtilisateur: EntrepotUtilisateur,
    adaptateurHachage: AdaptateurHachage
  ) => FonctionMiddleware;
};

export const fabriqueMiddleware = ({
  adaptateurJWT,
  adaptateurEnvironnement,
}: {
  adaptateurJWT: AdaptateurJWT;
  adaptateurEnvironnement: AdaptateurEnvironnement;
}): Middleware => {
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
    if (sessionAuthentifiée(requete.session?.token, adaptateurJWT)) suite();
    else reponse.redirect(`/connexion?urlRedirection=${encodeURIComponent(requete.originalUrl)}`);
  };

  const positionneLesCsp = () => async (requete: Request, reponse: Response, suite: NextFunction) =>
    helmet({
      contentSecurityPolicy: {
        directives: {
          connectSrc: [
            "'self'",
            'https://stats.beta.gouv.fr',
            'https://sentry.incubateur.net',
            ...(process.env.SVELTE_DEV_LOCAL_AVEC_HOT_RELOAD === 'true'
              ? [`ws://${requete.hostname}:${process.env.SVELTE_DEV_PORT ?? '3001'}`]
              : []),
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
            'https://stats.beta.gouv.fr',
            'https://browser.sentry-cdn.com',
            'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com',
          ],
          styleSrc: ["'self'", 'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com'],
          'upgrade-insecure-requests': process.env.SVELTE_DEV_LOCAL_AVEC_HOT_RELOAD === 'true' ? null : [],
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

  return {
    verifieJWT,
    verifieJWTNavigation,
    interdisLaMiseEnCache,
    positionneLesCsp,
    ajouteUtilisateurARequete,
  };
};

export const filetRouteAsynchrone =
  (route: RequestHandler) => (requete: Request, reponse: Response, suite: NextFunction) => {
    Promise.resolve(route(requete, reponse, suite)).catch(suite);
  };
