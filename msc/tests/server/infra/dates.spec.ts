import { describe, expect, it } from 'vitest';

import { aujourdhuiÀ } from '@infra/dates.js';

describe('Les calculs de dates', () => {
  describe("concernant aujourd'hui à une heure donnée", () => {
    it.each([
      ['avant cette heure', '2026-11-30T03:00:00Z'],
      ['après cette heure', '2026-11-30T22:00:00Z'],
    ])('renvoie cette heure le jour même, %s', (_, maintenant) => {
      const aujourdhui = aujourdhuiÀ({ heure: 6, fuseauHoraire: 'Europe/Paris' }, Temporal.Instant.from(maintenant));

      expect(aujourdhui.toInstant()).toStrictEqual(Temporal.Instant.from('2026-11-30T05:00:00Z'));
    });

    it('raisonne dans le fuseau horaire demandé, pas en UTC', () => {
      const aujourdhui = aujourdhuiÀ(
        { heure: 6, fuseauHoraire: 'Europe/Paris' },
        Temporal.Instant.from('2026-11-30T23:30:00Z')
      );

      expect(aujourdhui.toInstant()).toStrictEqual(Temporal.Instant.from('2026-12-01T05:00:00Z'));
    });

    it("tient compte de l'heure d'été", () => {
      const aujourdhui = aujourdhuiÀ(
        { heure: 6, fuseauHoraire: 'Europe/Paris' },
        Temporal.Instant.from('2026-07-14T12:00:00Z')
      );

      expect(aujourdhui.toInstant()).toStrictEqual(Temporal.Instant.from('2026-07-14T04:00:00Z'));
    });
  });
});
