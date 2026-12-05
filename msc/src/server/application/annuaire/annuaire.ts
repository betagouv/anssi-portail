import { departements } from '@metier/referentielDepartements.js';
import { régions } from '@metier/referentielRegions.js';
import { secteurs } from '@metier/referentielSecteurs.js';
import { tranchesEffectifEtablissement } from '@metier/referentielTranchesEffectifEtablissement.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';

export const annuaire = (adaptateur: ConfigurationServeur['adaptateurRechercheEntreprise']) => ({
  departements,
  régions,
  secteurs,
  tranchesEffectifEtablissement,
  chercheOrganisations: (recherche: string, département?: string) =>
    adaptateur.rechercheOrganisations(recherche, département ?? null),
});
