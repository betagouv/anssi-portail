import { DonnéesCréationRésultatTest, RésultatTest } from '../resultat-test/resultatTest.js';

export type DonnéesCréationRésultatTestExposition = DonnéesCréationRésultatTest;

export class RésultatTestExposition extends RésultatTest {
  constructor({ id, dateRealisation, utilisateur }: DonnéesCréationRésultatTestExposition) {
    super({ id, dateRealisation, utilisateur });
  }
}
