import type { IdentifiantMiniTest } from '../../../../back/src/metier/mini-tests/reactionMiniTest.js';

export type StatistiquesMiniTests = {
  compteurs: Record<IdentifiantMiniTest, number>;
  réactions: Partial<Record<IdentifiantMiniTest, Record<string, number>>>;
};
