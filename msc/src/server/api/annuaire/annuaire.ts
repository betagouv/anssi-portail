import { departements } from '@metier/referentielDepartements.js';
import { régions } from '@metier/referentielRegions.js';
import { secteurs } from '@metier/referentielSecteurs.js';
import { tranchesEffectifEtablissement } from '@metier/referentielTranchesEffectifEtablissement.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaRessourceAnnuaireOrganisations } from './ressourceAnnuaireOrganisations.schema.js';

export const annuaire = (adaptateur: ConfigurationServeur['adaptateurRechercheEntreprise']) => ({
  departements,
  régions,
  secteurs,
  tranchesEffectifEtablissement,
  async chercheOrganisations(url: URL) {
    const { searchParams } = url;
    const recherche = searchParams.getAll('recherche');
    const departements = searchParams.getAll('departement');
    const résultat = schemaRessourceAnnuaireOrganisations.safeParse({
      query: {
        recherche: recherche.length === 1 ? recherche[0] : undefined,
        departement: departements.length === 1 ? departements[0] : departements.length > 1 ? departements : undefined,
      },
    });
    if (!résultat.success) return undefined;
    const { recherche: terme, departement } = résultat.data.query;
    return { suggestions: await adaptateur.rechercheOrganisations(terme, departement ?? null) };
  },
});
