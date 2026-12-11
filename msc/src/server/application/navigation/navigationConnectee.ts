import type { Parcours } from '@metier/parcours.js';
import type { Utilisateur } from '@metier/utilisateur.js';

export type GestionnaireRequêtesComplémentaires = {
  attributionParcours: (parcours: Parcours) => (url: URL, utilisateur: Utilisateur) => Promise<void>;
  attributionParcoursMesure: (id: string, url: URL, utilisateur: Utilisateur) => Promise<void>;
  publieMesureConsultée: (id: string, utilisateur: Utilisateur) => Promise<void>;
};
