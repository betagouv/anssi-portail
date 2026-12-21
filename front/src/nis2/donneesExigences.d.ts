export type CategorieEntite = 'EntiteEssentielle' | 'EntiteImportante';

export type ExigenceComparee = {
  reference: string;
  contenu: string;
};

export type Correspondance = {
  niveau: 'NA' | 'faible' | 'moyen' | 'élevé';
  exigences: ExigenceComparee[];
  observations: string;
};

export type ExigenceBase = {
  reference: string;
  contenu: string;
};

export interface ExigenceNis2 extends ExigenceBase {
  objectifSecurite: string;
  thematique: string;
  entitesCible: CategorieEntite[];
  correspondance?: Correspondance;
}
