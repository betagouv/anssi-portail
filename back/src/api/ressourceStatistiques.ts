import cors from 'cors';
import { Request, Response, Router } from 'express';

import { calculeStatistiques } from '@metier/statistiques.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

export const ressourceStatistiques = ({
  adaptateurObservatoireMAC,
  adaptateurStatistiqueMiniTests,
  adaptateurStatistiqueParcours,
  entrepotUtilisateur,
  entrepôtRésultatTestMaturité,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '/',
    cors(),
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (_requete: Request, reponse: Response) => {
      const statistiques = await calculeStatistiques({
        adaptateurObservatoireMAC,
        entrepôtRésultatTestMaturité,
        entrepotUtilisateur,
        adaptateurStatistiqueMiniTests,
        adaptateurStatistiqueParcours,
      });

      reponse.send(statistiques);
    })
  );
  return routeur;
};
