import { Express, NextFunction, Request, RequestHandler, Response } from 'express';
import expressIpFilter from 'express-ipfilter';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ConfigurationServeur } from '../../configurationServeur.js';

export const configureLaGestionDErreur = (
  app: Express,
  configurationServeur: ConfigurationServeur,
  pageIntrouvable: RequestHandler
) => {
  const { controleurErreurs } = configurationServeur;

  app.use((erreur: unknown, _requete: Request, reponse: Response, suite: NextFunction) => {
    if (erreur instanceof expressIpFilter.IpDeniedError) {
      reponse.status(HttpStatusCode.Unauthorized).end();
      return;
    }
    suite(erreur);
  });

  app.use(controleurErreurs);

  app.use(pageIntrouvable);
};
