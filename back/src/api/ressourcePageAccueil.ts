import { Request, Response, Router } from 'express';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

export const ressourcePageAccueil = ({
  entrepotUtilisateur,
  middleware,
  adaptateurHachage,
}: ConfigurationServeur): Router => {
  const routeur = Router();
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    filetRouteAsynchrone(async (requête: Request, réponse: Response) => {
      if (requête.utilisateur) {
        return réponse.redirect('/tableau-de-bord');
      }

      await réponse.envoiePage('/');
    })
  );
  return routeur;
};
