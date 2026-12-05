import type { IdNiveau } from '../../niveaux-maturite/NiveauxMaturite.type.js';
import type { RéponsesResultatTest } from './ResultatsTest.type.js';

export type ReponseCreationSessionGroupe = {
  code: string;
  lienParticipant: string;
};

export type ResultatSession = {
  nombreParticipants: number;
  resume: Record<IdNiveau, { total: number; moyennes: RéponsesResultatTest }>;
};
