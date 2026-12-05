import type { ExigenceNis2 } from '../../nis2/exigence.type.js';

type Risque = {
  libelle: string;
  description: string;
};

export type Procédure = {
  titre: string;
  description?: string;
  étapes: string[];
  note?: string;
  lienPourAllerPlusLoin?: {
    libelle: string;
    url: string;
  };
};

export type Mesure = {
  id: string;
  titre: string;
  phraseAccroche: string;
  explications: string;
  actionPrioritaire: string;
  actionFacileAFaire: string;
  ordre: number;
  risques: Risque[];
  procédures: Procédure[];
  liens: {
    libelle: string;
    url: string;
  }[];
  exigences: ExigenceNis2[];
  estPriseEnCompte: boolean;
  idModule: number;
  nomModule: string;
};

export type Module = {
  id: number;
  nom: string;
  description: string;
  nombreMesuresTotal: number;
  nombreMesuresPrisesEnCompte: number;
  cibleBadge?: number;
  mesures: Mesure[];
};

export type ModuleDuParcours = Omit<Module, 'mesures'> & {
  mesures: Pick<Mesure, 'id' | 'titre' | 'estPriseEnCompte'>[];
};

export type PriseEnCompteRéponseApi = {
  nombreTotalMesuresPrisesEnCompte: number;
  badgeCyberdépartDebloqué: boolean;
  moduleTerminé: boolean;
  parcoursCompletTerminé: boolean;
};
