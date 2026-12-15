import { DonnéesCréationRésultatTest, RésultatTest } from '../resultat-test/resultatTest.js';

export type DonnéesCréationRésultatTestRéflexesCyber = {
  score: string;
} & DonnéesCréationRésultatTest;

export class RésultatTestRéflexesCyber extends RésultatTest {
  public readonly score: string;

  constructor({ id, dateRealisation, utilisateur, score }: DonnéesCréationRésultatTestRéflexesCyber) {
    super({ id, dateRealisation, utilisateur });

    this.score = score;
  }
}
