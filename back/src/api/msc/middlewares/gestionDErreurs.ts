import { Express, NextFunction, Request, Response } from 'express';
import expressIpFilter from 'express-ipfilter';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { erreurPageNonTrouvée } from '../../erreurs.js';

export const configureLaGestionDErreur = (app: Express, configurationServeur: ConfigurationServeur) => {
  const { controleurErreurs } = configurationServeur;

  app.use((erreur: unknown, _requete: Request, reponse: Response, suite: NextFunction) => {
    if (erreur instanceof expressIpFilter.IpDeniedError) {
      reponse.status(HttpStatusCode.Unauthorized).end();
      return;
    }
    suite(erreur);
  });

  app.use(controleurErreurs);

  app.use((_requete: Request, reponse: Response) => {
    return erreurPageNonTrouvée(reponse);
  });
};
