import { Express } from 'express';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { ressourcePages } from '../../ressourcePages.js';
import { ressourcePagesConnectees } from '../../ressourcePagesConnectees.js';
import { enregistreRouteDansExpress } from '../enregistreRoutes.js';

export const enregistreLesPages = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = enregistreRouteDansExpress(app);

  for (const { slug, route } of configurationServeur.pages) {
    if (route === 'publique') enregistreRoute(slug, ressourcePages(slug));
    if (route === 'connectée') enregistreRoute(slug, ressourcePagesConnectees(configurationServeur, slug));
  }
};
