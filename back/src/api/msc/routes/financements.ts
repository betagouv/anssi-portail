import { Express, Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { filetRouteAsynchrone } from '../../middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { enregistreRouteDansExpress } from '../enregistreRoutes.js';

export const enregistreLesFinancements = (app: Express) => {
  const routeur = Router({ mergeParams: true });
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requête, réponse) => {
      const id = requête.query.idFinancement;
      if (id) {
        return réponse.redirect(HttpStatusCode.MovedPermanently, `/financements/${id}`);
      }
      const paramètre = requête.params.id;
      if (paramètre === undefined) return réponse.envoiePage('/financements');
      const idFinancement = Number(paramètre);
      await réponse.envoiePage('/financements', { idFinancement });
    })
  );
  const enregistreRoute = enregistreRouteDansExpress(app);
  enregistreRoute('/financements', routeur);
  enregistreRoute('/financements/:id', routeur);
};
