import type { AvisParcours } from './avisParcours.js';
import type { MiniTest } from './mini-tests/mini-test.js';
import type { NiveauDeSatisfaction } from './niveauDeSatisfaction.js';
import type { Outil } from './outils/outils.js';

export type RetourExperience = {
  raison: string;
  precision?: string;
  emailDeContact?: string;
};

export type AvisUtilisateur = {
  niveauDeSatisfaction: NiveauDeSatisfaction;
  commentaire: string;
  emailDeContact?: string;
  pageSource?: string;
};

export type AvisNegatifSurUneMesure = {
  idMesure: string;
  titreMesure: string;
  commentaire?: string;
};

export type RetourNégatifSurMiniTest = {
  miniTest: MiniTest;
  commentaire?: string;
};

export type RetourNégatifSurArticle = {
  slug: string;
  commentaire?: string;
};

export type RetourNégatifSurOutil = {
  outil: Outil;
  commentaire?: string;
};

export type RapportTechnique = string[];

export interface MessagerieInstantanee {
  notifieUnAvisUtilisateur(avisUtilisateur: AvisUtilisateur): Promise<void>;
  notifieUnAvisParcours(avisParcours: AvisParcours): Promise<void>;
  notifieUnRetourExperience(retourExperience: RetourExperience): Promise<void>;
  notifieUnAvisNegatifSurUneMesure(avis: AvisNegatifSurUneMesure): Promise<void>;
  notifieUnRetourNégatifSurMiniTest(retour: RetourNégatifSurMiniTest): Promise<void>;
  notifieUnRetourNégatifSurArticle(retour: RetourNégatifSurArticle): Promise<void>;
  notifieUnRetourNégatifSurOutil(retour: RetourNégatifSurOutil): Promise<void>;
  notifieRapportTechnique(rapport: RapportTechnique): Promise<void>;
}
