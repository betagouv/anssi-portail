import type { Organisation } from '../ui/formulaire/SelectionOrganisation.types.js';

export type InformationsProfessionnelles = {
  prenom: string;
  nom: string;
  email: string;
  organisation?: Pick<Organisation, 'nom' | 'siret'> & { departement: string | null };
  telephone?: string;
  domainesSpecialite?: string[];
};

export type FormulaireInscription = {
  siretEntite?: string;
  telephone?: string;
  domainesSpecialite: string[];
  cguAcceptees: boolean;
  infolettreAcceptee: boolean;
  pixelDeSuiviAccepté: boolean;
};
