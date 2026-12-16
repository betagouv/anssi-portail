import { Router } from 'express';
import { z } from 'zod';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete, valideParametresRequete } from './zod.js';

export const ressourceItemsCyber = ({ entrepôtItemsCyber }: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (_requête, réponse) => {
      réponse.json(await entrepôtItemsCyber.tous());
    })
  );

  routeur.get(
    '/:nom',
    valideParametresRequete(z.object({ nom: z.string() })),
    filetRouteAsynchrone(async (requête, réponse) => {
      const item = await entrepôtItemsCyber.parNom(String(requête.params.nom));
      if (!item) {
        réponse.status(404).json({ erreur: 'Item cyber introuvable' });
        return;
      }
      réponse.json(item);
    })
  );
  return routeur;
};
