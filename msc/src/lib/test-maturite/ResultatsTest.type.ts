import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';

import type { IdRubrique } from './TestMaturite.type';

export type RéponsesResultatTest = Record<IdRubrique, number>;

export type SerieRadar = {
  id: IdNiveau;
  valeurs: RéponsesResultatTest;
  couleur: string;
};

type CodeLibelle = {
  code: string;
  libelle: string;
};

export type InfosOrganisation = {
  secteur: CodeLibelle | undefined;
  region: CodeLibelle | undefined;
  trancheEffectif: CodeLibelle | undefined;
};

export type DernierResultatTest = {
  reponses: RéponsesResultatTest;
  dateRealisation: string;
  idNiveau: IdNiveau;
  organisation: InfosOrganisation;
};

export type RepartitionResultatsTestPourUnNiveau = {
  id: IdNiveau;
  valeurs: Record<IdRubrique, number>;
  ratio: number;
  totalNombreTests?: number;
};
