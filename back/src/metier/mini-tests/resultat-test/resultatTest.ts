import { v7 as uuidv7 } from 'uuid';

import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { Utilisateur } from '../../utilisateur.js';

export type DonnéesCréationRésultatTest = {
  id?: string;
  dateRealisation?: Date;
  utilisateur?: Utilisateur;
};

export abstract class RésultatTest {
  id: string;
  dateRealisation: Date;
  utilisateur?: Utilisateur;

  constructor({ id, dateRealisation, utilisateur }: DonnéesCréationRésultatTest) {
    this.id = id ?? uuidv7();
    this.dateRealisation = dateRealisation ?? new Date();
    this.utilisateur = utilisateur;
  }

  async revendiquePropriete(utilisateur: Utilisateur, _adaptateurRechercheEntreprise: AdaptateurRechercheEntreprise) {
    this.utilisateur = utilisateur;
  }
}
