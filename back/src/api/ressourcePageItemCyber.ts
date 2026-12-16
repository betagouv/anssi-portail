import { Router } from 'express';

import { ItemCyber } from '@metier/items-cyber/itemCyber.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { erreurPageNonTrouvée } from './erreurs.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

export const ressourcePageItemCyber = (
  typologies: ItemCyber['typologie'][],
  { fournisseurChemin, entrepôtItemsCyber }: ConfigurationServeur
): Router => {
  const routeur = Router();

  routeur.get(
    '/:id',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requête, réponse) => {
      const item = await entrepôtItemsCyber.parNom(String(requête.params.id));

      if (!item || !typologies.includes(item.typologie)) {
        return erreurPageNonTrouvée(réponse, fournisseurChemin);
      }

      await réponse.type('html').envoieFichierEnrichi(fournisseurChemin.jekyll.page('fiche-item-cyber'));
    })
  );

  return routeur;
};
