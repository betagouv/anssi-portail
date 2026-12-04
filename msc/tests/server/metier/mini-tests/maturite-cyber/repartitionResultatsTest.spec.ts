import { ResultatTestMaturiteCreateur } from '#tests/support/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur';
import { describe, expect, it } from 'vitest';

import { RepartitionResultatsTest } from '@metier/mini-tests/maturite-cyber/repartitionResultatsTest.js';
import { RésultatTestMaturité } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';

describe('Les répartitions des résultats de test', () => {
  describe('Lorsque le filtre est actif', () => {
    it("calcule le ratio d'un niveau", async () => {
      const createur = new ResultatTestMaturiteCreateur();
      const resultats: RésultatTestMaturité[] = [
        ...(await createur.deNiveau('insuffisant').creePlusieurs(3)),
        await createur.deNiveau('emergent').cree(),
      ];

      const repartitions = new RepartitionResultatsTest(resultats).calculeRepartitionParNiveau();

      expect(repartitions[0].ratio).toBe(0.75);
      expect(repartitions[1].ratio).toBe(0.25);
    });
  });
});
