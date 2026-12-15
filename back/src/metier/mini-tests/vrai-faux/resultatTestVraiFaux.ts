import { DonnéesCréationRésultatTest, RésultatTest } from '../resultat-test/resultatTest.js';

export type DonnéesCréationRésultatTestVraiFaux = {
  score: string;
} & DonnéesCréationRésultatTest;

export class RésultatTestVraiFaux extends RésultatTest {
  public readonly score: string;

  constructor({ id, dateRealisation, utilisateur, score }: DonnéesCréationRésultatTestVraiFaux) {
    super({ id, dateRealisation, utilisateur });

    this.score = score;
  }
}
