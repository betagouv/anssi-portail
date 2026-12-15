import { DonnéesCréationRésultatTest, RésultatTest } from '../resultat-test/resultatTest.js';

export type DonnéesCréationRésultatTestHameçonnage = {
  score: string;
} & DonnéesCréationRésultatTest;

export class RésultatTestHameçonnage extends RésultatTest {
  public readonly score: string;

  constructor({ id, dateRealisation, utilisateur, score }: DonnéesCréationRésultatTestHameçonnage) {
    super({ id, dateRealisation, utilisateur });

    this.score = score;
  }
}
