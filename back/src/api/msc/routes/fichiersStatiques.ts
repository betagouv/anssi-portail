import { join } from 'node:path';
import cors from 'cors';
import express, { Express, Response } from 'express';

import { FournisseurChemin } from '../../fournisseurChemin.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { enregistreRouteDansExpress } from '../enregistreRoutes.js';

const sertLesFichiersStatiques = (chemin: string) =>
  express.static(chemin, {
    setHeaders: (réponse: Response) => {
      réponse.setHeader('cache-control', process.env.CACHE_CONTROL_FICHIERS_STATIQUES || 'no-store');
      réponse.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  });

export const enregistreLesFichiersStatiques = (app: Express, { front }: FournisseurChemin) => {
  const enregistreRoute = enregistreRouteDansExpress(app);
  enregistreRoute('/assets/styles', cors(), sertLesFichiersStatiques(join(front.client(), 'styles')));
  enregistreRoute(`/assets`, cors(), sertLesFichiersStatiques(front.assets()));
  enregistreRoute('/lib-svelte/dist/client', sertLesFichiersStatiques(front.client()));
  app.get('/favicon.ico', valideCorpsRequete(corpsVide), (_, réponse) => réponse.sendFile(front.favicon()));
};
