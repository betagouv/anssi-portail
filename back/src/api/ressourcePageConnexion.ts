import { Request, Response, Router } from 'express';

import type { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { destinationAprèsConnexion } from './routesPagesConnectees.js';
import { detruisSession } from './session.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const ressourcePageConnexion = (pages: ConfigurationServeur['pages']): Router => {
  const destinationAutorisée = destinationAprèsConnexion(pages);
  const routeur = Router();

  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const urlRedirection = requete.query.urlRedirection;
      if (urlRedirection !== undefined && !destinationAutorisée(urlRedirection)) {
        reponse.redirect('/connexion');
        return;
      }

      detruisSession(requete, reponse);
      await reponse.envoiePage('/connexion');
    })
  );

  return routeur;
};
export { ressourcePageConnexion };
