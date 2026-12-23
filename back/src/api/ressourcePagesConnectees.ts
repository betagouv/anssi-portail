import { RequestHandler, Router } from 'express';

import type { SlugPage } from '@infra/enrichissement/adaptateurRenduPage.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { rendLaPage } from './ressourcePages.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const ressourcePagesConnectees = (
  { middleware, entrepotUtilisateur, adaptateurHachage }: ConfigurationServeur,
  slugPage: SlugPage,
  gestionnairesRequêtesComplémentaires: RequestHandler[] = []
): Router => {
  const routeur = Router({ mergeParams: true });

  routeur.get(
    '/',
    middleware.verifieJWTNavigation,
    valideCorpsRequete(corpsVide),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    ...gestionnairesRequêtesComplémentaires,
    rendLaPage(slugPage)
  );

  return routeur;
};
export { ressourcePagesConnectees };
