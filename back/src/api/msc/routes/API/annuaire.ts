import { Express, RequestHandler } from 'express';

import { ressourceAnnuaireDepartements } from '../../../annuaire/ressourceAnnuaireDepartements.js';
import { ressourceAnnuaireOrganisations } from '../../../annuaire/ressourceAnnuaireOrganisations.js';
import { ressourceAnnuaireRegions } from '../../../annuaire/ressourceAnnuaireRegions.js';
import { ressourceAnnuaireSecteursActivite } from '../../../annuaire/ressourceAnnuaireSecteursActivite.js';
import { ressourceAnnuaireTranchesEffectif } from '../../../annuaire/ressourceAnnuaireTranchesEffectif.js';
import { ConfigurationServeur } from '../../../configurationServeur.js';
import { enregistreRouteDansExpress } from '../../enregistreRoutes.js';

export const enregistreLesAnnuaires = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = (suffixe: string, ...gestionnaires: RequestHandler[]) =>
    enregistreRouteDansExpress(app)(`/api/annuaire${suffixe}`, ...gestionnaires);

  enregistreRoute('/organisations', ressourceAnnuaireOrganisations(configurationServeur));
  enregistreRoute('/departements', ressourceAnnuaireDepartements(configurationServeur));
  enregistreRoute('/regions', ressourceAnnuaireRegions(configurationServeur));
  enregistreRoute('/secteurs-activite', ressourceAnnuaireSecteursActivite(configurationServeur));
  enregistreRoute('/tranches-effectif', ressourceAnnuaireTranchesEffectif(configurationServeur));
};
