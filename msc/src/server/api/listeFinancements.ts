import { Financement } from '@metier/financement.js';
import { estCodeRegion } from '@metier/referentielRegions.js';
import { trancheEffectifParCode } from '@metier/referentielTranchesEffectifEtablissement.js';
import type { Utilisateur } from '@metier/utilisateur.js';

import type { ConfigurationServeur } from '../configurationServeur.js';

const construitFiltreFinancementParRegion = (codeRegion?: string) => {
  if (!estCodeRegion(codeRegion)) {
    return () => true;
  }
  return (financement: Financement): boolean =>
    financement.régions.includes('FRANCE') || financement.régions.includes(codeRegion);
};

const construitFiltreFinancementParEntite = ({
  estAssociation,
  estCollectivite,
  codeTrancheEffectif,
}: {
  estAssociation: boolean;
  estCollectivite: boolean;
  codeTrancheEffectif?: string;
}) => {
  if (estCollectivite) {
    return (financement: Financement): boolean => financement.entitésÉligibles.includes('Collectivités');
  }
  if (estAssociation) {
    return (financement: Financement): boolean => financement.entitésÉligibles.includes('Associations');
  }
  const trancheEffectif = trancheEffectifParCode(codeTrancheEffectif);
  if (trancheEffectif.code !== 'NN') {
    const codeEffectifNombre = Number(trancheEffectif.code);
    if (codeEffectifNombre < 12) {
      return (financement: Financement): boolean => financement.entitésÉligibles.includes('TPE');
    }
    if (codeEffectifNombre < 32) {
      return (financement: Financement): boolean => financement.entitésÉligibles.includes('PME');
    }
    if (codeEffectifNombre < 52) {
      return (financement: Financement): boolean => financement.entitésÉligibles.includes('ETI');
    }
    return (financement: Financement): boolean => financement.entitésÉligibles.includes('Entreprises');
  }
  return () => true;
};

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
