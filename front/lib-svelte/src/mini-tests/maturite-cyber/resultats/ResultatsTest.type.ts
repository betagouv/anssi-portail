import type { IdRubrique } from '@mini-tests/maturite-cyber/TestMaturite.type';
import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';

export type RéponsesResultatTest = Record<IdRubrique, number>;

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
