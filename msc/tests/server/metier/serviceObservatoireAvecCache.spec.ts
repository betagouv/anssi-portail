import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ServiceObservatoireAvecCache } from '@metier/serviceObservatoireAvecCache.js';
import { AdaptateurObservatoireMACMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMACMemoire.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSCMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSCMemoire.js';
import { AdaptateurObservatoireMSSMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSSMemoire.js';

describe('Le service Observatoire avec cache', () => {
  let adaptateurObservatoireMSS: AdaptateurObservatoireMSSMemoire;
  let adaptateurObservatoireMSC: AdaptateurObservatoireMSCMemoire;
  let observatoire: ServiceObservatoireAvecCache;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Temporal'] });
    vi.setSystemTime(Temporal.Instant.from('2026-11-30T10:00:00Z'));
    adaptateurObservatoireMSS = new AdaptateurObservatoireMSSMemoire();
    adaptateurObservatoireMSC = new AdaptateurObservatoireMSCMemoire();
    vi.spyOn(adaptateurObservatoireMSS, 'totalServices');
    vi.spyOn(adaptateurObservatoireMSC, 'totalTestsMaturite');
    observatoire = new ServiceObservatoireAvecCache({
      adaptateurObservatoireMSS,
      adaptateurObservatoireMSC,
      adaptateurObservatoireMAC: new AdaptateurObservatoireMACMemoire(),
      adaptateurObservatoireMenaceCyber: new AdaptateurObservatoireMenaceCyber(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('concernant les données des projets', () => {
    it("ne les recalcule pas d'un appel à l'autre", async () => {
      await observatoire.donneesProjets();
      await observatoire.donneesProjets();

      expect(adaptateurObservatoireMSS.totalServices).toHaveBeenCalledOnce();
    });

    it('les recalcule après 3h, heure de Paris, une fois la synchronisation de nuit passée', async () => {
      await observatoire.donneesProjets();
      vi.setSystemTime(Temporal.Instant.from('2026-12-01T03:01:00Z'));

      await observatoire.donneesProjets();

      expect(adaptateurObservatoireMSS.totalServices).toHaveBeenCalledTimes(2);
    });
  });

  describe('concernant les données des organisations', () => {
    it('ne les recalcule pas pour une même combinaison de filtres, quel que soit l’ordre des types', async () => {
      await observatoire.donneesOrganisations({ region: 'FR-IDF', typesOrganisation: ['TPE', 'PME'] });
      await observatoire.donneesOrganisations({ region: 'FR-IDF', typesOrganisation: ['PME', 'TPE', 'TPE'] });

      expect(adaptateurObservatoireMSC.totalTestsMaturite).toHaveBeenCalledOnce();
    });

    it('les calcule pour chaque combinaison de filtres différente', async () => {
      await observatoire.donneesOrganisations({});
      await observatoire.donneesOrganisations({ region: 'FR-IDF' });
      await observatoire.donneesOrganisations({ departement: '75' });

      expect(adaptateurObservatoireMSC.totalTestsMaturite).toHaveBeenCalledTimes(3);
    });

    it('les recalcule après 3h, heure de Paris, une fois la synchronisation de nuit passée', async () => {
      await observatoire.donneesOrganisations({ region: 'FR-IDF' });
      vi.setSystemTime(Temporal.Instant.from('2026-12-01T03:01:00Z'));

      await observatoire.donneesOrganisations({ region: 'FR-IDF' });

      expect(adaptateurObservatoireMSC.totalTestsMaturite).toHaveBeenCalledTimes(2);
    });
  });
});
