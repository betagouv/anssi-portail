import { Express, RequestHandler } from 'express';

import { ressourceAvisArticle } from '../../../blog/ressourceAvisArticle.js';
import { ConfigurationServeur } from '../../../configurationServeur.js';
import { ressourceDocumentsGuide } from '../../../guides/ressourceDocumentsGuide.js';
import { ressourceDemandesAide } from '../../../mon-aide-cyber/ressourceDemandesAide.js';
import { ressourceFinancements } from '../../../ressourceFinancements.js';
import { enregistreRouteDansExpress } from '../../enregistreRoutes.js';

export const enregistreLesRoutesAPI = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = (suffixe: string, ...gestionnaires: RequestHandler[]) =>
    enregistreRouteDansExpress(app)(`/api${suffixe}`, ...gestionnaires);

  enregistreRoute('/mon-aide-cyber/demandes-aide', ressourceDemandesAide(configurationServeur));

  enregistreRoute('/financements', ressourceFinancements(configurationServeur));

  enregistreRoute('/guides', ressourceDocumentsGuide(configurationServeur));

  enregistreRoute('/articles', ressourceAvisArticle(configurationServeur));
};
