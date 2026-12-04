import { Express, NextFunction, Request, RequestHandler, Response } from 'express';
import expressIpFilter from 'express-ipfilter';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { erreurPageInterdite, ErreurTraverséeDeChemin } from '../../erreurs.js';
import { FichierInconnu } from '../../fournisseurChemin.js';

export const configureLaGestionDErreur = (
  app: Express,
  configurationServeur: ConfigurationServeur,
  pageIntrouvable: RequestHandler
) => {
  const { controleurErreurs } = configurationServeur;

  app.use((erreur: unknown, requete: Request, reponse: Response, suite: NextFunction) => {
    if (erreur instanceof expressIpFilter.IpDeniedError) {
      reponse.status(HttpStatusCode.Unauthorized).end();
      return;
    }
    if (erreur instanceof FichierInconnu) {
      return pageIntrouvable(requete, reponse, suite);
    }
    if (erreur instanceof ErreurTraverséeDeChemin) {
      return erreurPageInterdite(reponse);
    }
    suite(erreur);
  });

  app.use(controleurErreurs);

  app.use(pageIntrouvable);
};
