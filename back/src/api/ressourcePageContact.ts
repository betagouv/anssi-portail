import { Request, Response, Router } from 'express';

import { estCodeRegion } from '@metier/referentielRegions.js';

import { erreurPageNonTrouvée } from './erreurs.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const ressourcePageContact = (): Router => {
  const routeur = Router();

  routeur.get(
    '/:id',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const regionInitiale = String(requete.params.id).toUpperCase();
      if (!estCodeRegion(regionInitiale)) {
        return erreurPageNonTrouvée(reponse);
      }
      await reponse.envoiePage('/contacts', { regionInitiale });
    })
  );

  return routeur;
};
export { ressourcePageContact };
