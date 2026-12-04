import { Express, RequestHandler } from 'express';

import { ConfigurationServeur } from '../../../configurationServeur.js';
import { ressourceDocumentsGuide } from '../../../guides/ressourceDocumentsGuide.js';
import { enregistreRouteDansExpress } from '../../enregistreRoutes.js';

export const enregistreLesRoutesAPI = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = (suffixe: string, ...gestionnaires: RequestHandler[]) =>
    enregistreRouteDansExpress(app)(`/api${suffixe}`, ...gestionnaires);

  enregistreRoute('/guides', ressourceDocumentsGuide(configurationServeur));
};
