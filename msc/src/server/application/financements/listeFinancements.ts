import {
  construitFiltreFinancementParEntite,
  construitFiltreFinancementParRegion,
} from '@metier/eligibiliteFinancement.js';
import type { Utilisateur } from '@metier/utilisateur.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';

export const listeFinancements =
  ({ entrepotFinancement, adaptateurRechercheEntreprise }: ConfigurationServeur) =>
  async (utilisateur?: Utilisateur) => {
    let financements = await entrepotFinancement.tous();
    if (utilisateur) {
      const organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(utilisateur.siretEntite, null);
      if (organisation) {
        financements = financements
          .filter(construitFiltreFinancementParEntite(organisation))
          .filter(construitFiltreFinancementParRegion(organisation.codeRegion));
      }
    }
    return financements.map((financement) => ({
      id: financement.id,
      nom: financement.nom,
      financeur: financement.financeur,
      typesDeFinancement: financement.typesDeFinancement,
      entitésÉligibles: financement.entitésÉligibles,
      périmètresGéographiques: financement.périmètresGéographiques,
      régions: financement.régions,
    }));
  };
