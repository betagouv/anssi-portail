import type { Activite } from '../../../../../back/src/metier/nis2-simulateur/Activite.definitions.ts';
import type {
  AppartenancePaysUnionEuropeenne,
  DesignationOperateurServicesEssentiels,
  TrancheBilanFinancier,
  TrancheChiffreAffaire,
  TrancheNombreEmployes,
  TypeStructure,
} from '../../../../../back/src/metier/nis2-simulateur/ChampsSimulateur.definitions.ts';
import type { SecteurActivite } from '../../../../../back/src/metier/nis2-simulateur/SecteurActivite.definitions.ts';
import type { SousSecteurActivite } from '../../../../../back/src/metier/nis2-simulateur/SousSecteurActivite.definitions.ts';

export type ActionQuestionnaire =
  | ActionVide
  | ActionSuivantÉtapePréalable
  | ActionValideÉtapeDésignation
  | ActionValideÉtapeAppartenanceUE
  | ActionValideTypeStructure
  | ActionValideTailleEntitePrivée
  | ActionValideSecteursActivité
  | ActionValideSousSecteursActivité
  | ActionValideActivités
  | ActionValideLocalisationÉtablissementPrincipal
  | ActionValideLocalisationServicesNumériques;

interface ActionVide {
  type: 'VIDE';
}

interface ActionSuivantÉtapePréalable {
  type: 'VALIDE_ETAPE_PREALABLE';
}

interface ActionValideÉtapeDésignation {
  type: 'VALIDE_ETAPE_DESIGNATION';
  designations: DesignationOperateurServicesEssentiels[];
}

interface ActionValideÉtapeAppartenanceUE {
  type: 'VALIDE_ETAPE_APPARTENANCE_UE';
  appartenances: AppartenancePaysUnionEuropeenne[];
}

interface ActionValideTypeStructure {
  type: 'VALIDE_ETAPE_TYPE_STRUCTURE';
  types: TypeStructure[];
}

interface ActionValideTailleEntitePrivée {
  type: 'VALIDE_ETAPE_TAILLE_ENTITE_PRIVEE';
  nombreEmployes: TrancheNombreEmployes[];
  chiffreAffaire: TrancheChiffreAffaire[];
  bilanFinancier: TrancheBilanFinancier[];
}

interface ActionValideSecteursActivité {
  type: 'VALIDE_ETAPE_SECTEURS_ACTIVITE';
  secteurs: SecteurActivite[];
}

interface ActionValideSousSecteursActivité {
  type: 'VALIDE_ETAPE_SOUS_SECTEURS_ACTIVITE';
  sousSecteurs: SousSecteurActivite[];
}

interface ActionValideActivités {
  type: 'VALIDE_ETAPE_ACTIVITES';
  activites: Activite[];
}

interface ActionValideLocalisationÉtablissementPrincipal {
  type: 'VALIDE_ETAPE_LOCALISATION_ETABLISSEMENT_PRINCIPAL';
  paysDecision: AppartenancePaysUnionEuropeenne[];
  paysOperation: AppartenancePaysUnionEuropeenne[];
  paysSalaries: AppartenancePaysUnionEuropeenne[];
}

interface ActionValideLocalisationServicesNumériques {
  type: 'VALIDE_ETAPE_LOCALISATION_SERVICES_NUMERIQUES';
  pays: AppartenancePaysUnionEuropeenne[];
}

export const valideÉtapePréalable = (): ActionSuivantÉtapePréalable => ({
  type: 'VALIDE_ETAPE_PREALABLE',
});

export const valideÉtapeDésignation = (
  designations: DesignationOperateurServicesEssentiels[]
): ActionValideÉtapeDésignation => ({
  type: 'VALIDE_ETAPE_DESIGNATION',
  designations,
});

export const valideÉtapeAppartenanceUE = (
  appartenances: AppartenancePaysUnionEuropeenne[]
): ActionValideÉtapeAppartenanceUE => ({
  type: 'VALIDE_ETAPE_APPARTENANCE_UE',
  appartenances,
});

export const valideTypeStructure = (types: TypeStructure[]): ActionValideTypeStructure => ({
  type: 'VALIDE_ETAPE_TYPE_STRUCTURE',
  types,
});

export const valideTailleEntitePrivée = (
  nombreEmployes: TrancheNombreEmployes[],
  chiffreAffaire: TrancheChiffreAffaire[],
  bilanFinancier: TrancheBilanFinancier[]
): ActionValideTailleEntitePrivée => ({
  type: 'VALIDE_ETAPE_TAILLE_ENTITE_PRIVEE',
  nombreEmployes,
  chiffreAffaire,
  bilanFinancier,
});

export const valideSecteursActivité = (secteurs: SecteurActivite[]): ActionValideSecteursActivité => ({
  type: 'VALIDE_ETAPE_SECTEURS_ACTIVITE',
  secteurs,
});

export const valideSousSecteursActivité = (sousSecteurs: SousSecteurActivite[]): ActionValideSousSecteursActivité => ({
  type: 'VALIDE_ETAPE_SOUS_SECTEURS_ACTIVITE',
  sousSecteurs,
});

export const valideActivités = (activites: Activite[]): ActionValideActivités => ({
  type: 'VALIDE_ETAPE_ACTIVITES',
  activites,
});

export const valideLocalisationÉtablissementPrincipal = (
  paysDecision: AppartenancePaysUnionEuropeenne[],
  paysOperation: AppartenancePaysUnionEuropeenne[],
  paysSalaries: AppartenancePaysUnionEuropeenne[]
): ActionValideLocalisationÉtablissementPrincipal => ({
  type: 'VALIDE_ETAPE_LOCALISATION_ETABLISSEMENT_PRINCIPAL',
  paysDecision,
  paysOperation,
  paysSalaries,
});

export const valideLocalisationServicesNumériques = (
  pays: AppartenancePaysUnionEuropeenne[]
): ActionValideLocalisationServicesNumériques => ({
  type: 'VALIDE_ETAPE_LOCALISATION_SERVICES_NUMERIQUES',
  pays,
});
