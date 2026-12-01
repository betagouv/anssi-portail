import { describe, expect, it, vi } from 'vitest';

import { FiltresObservatoire, SeuilCompletion } from '@metier/observatoire.js';
import { departements } from '@metier/referentielDepartements.js';
import { ServiceObservatoire } from '@metier/serviceObservatoire.js';
import { AdaptateurObservatoireMSC } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSC.js';

const AUCUNE_ORGANISATION = { total: 0, organisations: 0 };

describe('Le service Observatoire', () => {
  const adaptateurObservatoireMSS = {
    totalServices: async () => 3,
    cumulMensuelServices: async () => [{ mois: '2026-01', cumul: 3 }],
    mesuresFaitesParMois: async () => [{ mois: '2026-01', total: 42 }],
    servicesParNiveauSecurite: async () => [{ niveauSecurite: 'Modérés', total: 3 }],
    cumulMensuelHomologations: async () => [{ mois: '2026-01', cumul: 1 }],
    dateDerniereExecution: async () => new Date('2026-02-01T08:00:00.000Z'),
  };

  const adaptateurObservatoireMSC = {
    totalTestsMaturite: async () => ({ total: 5, organisations: 5 }),
    testsMaturiteParNiveau: async () => [
      { niveau: 'Émergent', total: 3 },
      { niveau: 'Optimal', total: 2 },
    ],
    totalTestsSensibilisation: async () => ({ total: 12, organisations: 12 }),
    cumulMensuelTestsSensibilisation: async () => [{ mois: '2026-02', cumul: 12 }],
    totalParcoursRejoints: async () => 7,
    totalCyberdepartsValides: async () => ({ total: 4, organisations: 4 }),
    cumulMensuelCyberdepartsValides: async () => [{ mois: '2026-02', cumul: 4 }],
    cyberdepartsValidesParDepartement: async () => [{ departement: '35', total: 2, organisations: 2 }],
    totalCompletions: async (seuil: SeuilCompletion) => ({ total: 100 - seuil, organisations: 100 - seuil }),
    cumulMensuelCompletions: async (seuil: SeuilCompletion) => [{ mois: '2026-02', cumul: 100 - seuil }],
    completionsParDepartement: async (seuil: SeuilCompletion) => [
      { departement: '2A', total: seuil, organisations: seuil },
    ],
    dateDerniereExecution: async () => new Date('2026-03-01T02:30:00.000Z'),
  };

  const adaptateurObservatoireMAC = {
    dernierNombreDeDiagnostics: async () => ({ total: 1234, date: new Date('2026-02-15') }),
  };

  const donneesMenaceCyber = {
    evenementsSecurite: {
      total: '3 586',
      source: 'ANSSI, Panorama de la Cybermenace 2025',
      date: null,
    },
    incidents: {
      total: '1 366',
      source: 'ANSSI, Panorama de la Cybermenace 2025',
      date: null,
    },
    rançongiciels: {
      total: '48 %',
      source: 'ANSSI, signalements 2025',
      date: null,
    },
    fraudesVirement: {
      total: '+170 %',
      source: 'Cybermalveillance.gouv.fr, demandes d’assistance 2025',
      date: null,
    },
    cyberharcèlements: {
      total: '+205 %',
      source: 'Cybermalveillance.gouv.fr, demandes d’assistance 2025',
      date: null,
    },
    volsDonnées: {
      total: '+51 %',
      source: 'ANSSI, signalements 2025',
      date: null,
    },
  };
  const adaptateurObservatoireMenaceCyber = {
    donnees: () => donneesMenaceCyber,
  };

  describe('sur demande des données de projets', () => {
    it("agrège les résultats de l'adaptateur MSS, en y ajoutant la source et la date", async () => {
      const observatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS,
        adaptateurObservatoireMAC,
        adaptateurObservatoireMSC,
        adaptateurObservatoireMenaceCyber,
      });

      const donneesProjets = await observatoire.donneesProjets();

      expect(donneesProjets).toStrictEqual({
        services: {
          source: 'MonServiceSécurisé',
          date: new Date('2026-02-01T08:00:00.000Z'),
          total: 3,
          cumulMensuel: [{ mois: '2026-01', cumul: 3 }],
          parNiveauSecurite: [{ niveauSecurite: 'Modérés', total: 3 }],
        },
        mesuresFaites: {
          source: 'MonServiceSécurisé',
          date: new Date('2026-02-01T08:00:00.000Z'),
          parMois: [{ mois: '2026-01', total: 42 }],
        },
        homologations: {
          source: 'MonServiceSécurisé',
          date: new Date('2026-02-01T08:00:00.000Z'),
          cumulMensuel: [{ mois: '2026-01', cumul: 1 }],
        },
      });
    });
  });

  describe('sur demande des données des organisations', () => {
    it("agrège les résultats de l'adaptateur MSC, en y ajoutant la source et la date", async () => {
      const observatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS,
        adaptateurObservatoireMAC,
        adaptateurObservatoireMSC,
        adaptateurObservatoireMenaceCyber,
      });

      const donneesOrganisations = await observatoire.donneesOrganisations({});

      expect(donneesOrganisations).toStrictEqual({
        testsMaturite: {
          source: 'MesServicesCyber',
          date: new Date('2026-03-01T02:30:00.000Z'),
          total: 5,
          parNiveau: [
            { niveau: 'Émergent', total: 3 },
            { niveau: 'Optimal', total: 2 },
          ],
        },
        testsSensibilisation: {
          source: 'MesServicesCyber',
          date: new Date('2026-03-01T02:30:00.000Z'),
          total: 12,
          cumulMensuel: [{ mois: '2026-02', cumul: 12 }],
        },
        demarchesInitiees: {
          source: 'MesServicesCyber',
          date: new Date('2026-02-15'),
          total: 7 + 1234,
        },
        diagnosticsCyberdepart: {
          source: 'MesServicesCyber',
          date: new Date('2026-02-15'),
          total: 1234,
        },
        cyberdepartsValides: {
          source: 'MesServicesCyber',
          date: new Date('2026-03-01T02:30:00.000Z'),
          total: 4,
          cumulMensuel: [{ mois: '2026-02', cumul: 4 }],
          parDepartement: expect.any(Array),
        },
        completions: {
          source: 'MesServicesCyber',
          date: new Date('2026-03-01T02:30:00.000Z'),
          parSeuil: [
            { seuil: 50, total: 50, cumulMensuel: [{ mois: '2026-02', cumul: 50 }], parDepartement: expect.any(Array) },
            { seuil: 80, total: 20, cumulMensuel: [{ mois: '2026-02', cumul: 20 }], parDepartement: expect.any(Array) },
            { seuil: 100, total: 0, cumulMensuel: [{ mois: '2026-02', cumul: 0 }], parDepartement: expect.any(Array) },
          ],
        },
      });
    });

    it('répartit les niveaux validés sur tous les départements, à zéro pour ceux sans donnée', async () => {
      const observatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS,
        adaptateurObservatoireMAC,
        adaptateurObservatoireMSC,
        adaptateurObservatoireMenaceCyber,
      });

      const { cyberdepartsValides, completions } = await observatoire.donneesOrganisations({});

      expect(cyberdepartsValides).toHaveProperty('parDepartement.length', departements.length);
      expect(cyberdepartsValides).toHaveProperty(
        'parDepartement',
        expect.arrayContaining([
          { code: '35', nom: 'Ille-et-Vilaine', total: 2 },
          { code: '01', nom: 'Ain', total: 0 },
        ])
      );
      expect(completions.parSeuil[1]).toHaveProperty('parDepartement.length', departements.length);
      expect(completions.parSeuil[1]).toHaveProperty(
        'parDepartement',
        expect.arrayContaining([{ code: '2A', nom: 'Corse-du-Sud', total: 80 }])
      );
    });

    it("transmet les filtres à l'adaptateur MSC", async () => {
      const totalTestsMaturite = vi.fn(async () => AUCUNE_ORGANISATION);
      const totalTestsSensibilisation = vi.fn(async () => AUCUNE_ORGANISATION);
      const totalCyberdepartsValides = vi.fn(async () => AUCUNE_ORGANISATION);
      const totalCompletions = vi.fn(async () => AUCUNE_ORGANISATION);
      const observatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS,
        adaptateurObservatoireMAC,
        adaptateurObservatoireMSC: {
          ...adaptateurObservatoireMSC,
          totalTestsMaturite,
          totalTestsSensibilisation,
          totalCyberdepartsValides,
          totalCompletions,
        },
        adaptateurObservatoireMenaceCyber,
      });
      const filtres: FiltresObservatoire = { region: 'FR-IDF', typesOrganisation: ['TPE'] };

      await observatoire.donneesOrganisations(filtres);

      expect(totalTestsMaturite).toHaveBeenCalledWith(filtres);
      expect(totalTestsSensibilisation).toHaveBeenCalledWith(filtres);
      expect(totalCyberdepartsValides).toHaveBeenCalledWith(filtres);
      expect(totalCompletions).toHaveBeenCalledWith(50, filtres);
      expect(totalCompletions).toHaveBeenCalledWith(80, filtres);
      expect(totalCompletions).toHaveBeenCalledWith(100, filtres);
    });

    describe('concernant le secret statistique', () => {
      const FILTRES: FiltresObservatoire = { region: 'FR-BRE' };
      const comptage = (organisations: number) => async () => ({ total: organisations * 3, organisations });

      const observatoireAvec = (adaptateur: Partial<AdaptateurObservatoireMSC>) =>
        new ServiceObservatoire({
          adaptateurObservatoireMSS,
          adaptateurObservatoireMAC,
          adaptateurObservatoireMSC: { ...adaptateurObservatoireMSC, ...adaptateur },
          adaptateurObservatoireMenaceCyber,
        });

      it('masque les indicateurs filtrés concernant moins de 10 organisations distinctes', async () => {
        const observatoire = observatoireAvec({
          totalTestsMaturite: comptage(9),
          totalTestsSensibilisation: comptage(9),
          totalCyberdepartsValides: comptage(9),
          totalCompletions: comptage(9),
        });

        const donnees = await observatoire.donneesOrganisations(FILTRES);

        const dateEtSource = { date: new Date('2026-03-01T02:30:00.000Z'), source: 'MesServicesCyber' };
        expect(donnees.testsMaturite).toStrictEqual({ ...dateEtSource, secretStatistique: true });
        expect(donnees.testsSensibilisation).toStrictEqual({ ...dateEtSource, secretStatistique: true });
        expect(donnees.cyberdepartsValides).toStrictEqual({ ...dateEtSource, secretStatistique: true });
        expect(donnees.completions.parSeuil).toStrictEqual([
          { seuil: 50, secretStatistique: true },
          { seuil: 80, secretStatistique: true },
          { seuil: 100, secretStatistique: true },
        ]);
      });

      it('affiche les indicateurs filtrés concernant au moins 10 organisations distinctes', async () => {
        const observatoire = observatoireAvec({
          totalTestsMaturite: comptage(10),
          totalTestsSensibilisation: comptage(10),
          totalCyberdepartsValides: comptage(10),
          totalCompletions: comptage(10),
        });

        const donnees = await observatoire.donneesOrganisations(FILTRES);

        expect(donnees.testsMaturite).toHaveProperty('total', 30);
        expect(donnees.testsSensibilisation).toHaveProperty('total', 30);
        expect(donnees.cyberdepartsValides).toHaveProperty('total', 30);
        expect(donnees.completions.parSeuil.map((seuil) => 'total' in seuil && seuil.total)).toStrictEqual([
          30, 30, 30,
        ]);
      });

      it('évalue le secret statistique de chaque seuil de complétion indépendamment', async () => {
        const observatoire = observatoireAvec({
          totalCompletions: async (seuil) => ({ total: 100, organisations: seuil === 100 ? 3 : 50 }),
        });

        const { completions } = await observatoire.donneesOrganisations(FILTRES);

        expect(completions.parSeuil[0]).toHaveProperty('total', 100);
        expect(completions.parSeuil[2]).toStrictEqual({ seuil: 100, secretStatistique: true });
      });

      it('masque les départements filtrés concernant moins de 10 organisations distinctes', async () => {
        const observatoire = observatoireAvec({
          totalCyberdepartsValides: comptage(30),
          cyberdepartsValidesParDepartement: async () => [
            { departement: '35', total: 40, organisations: 12 },
            { departement: '29', total: 20, organisations: 9 },
          ],
        });

        const { cyberdepartsValides } = await observatoire.donneesOrganisations(FILTRES);

        expect(cyberdepartsValides).toHaveProperty(
          'parDepartement',
          expect.arrayContaining([
            { code: '35', nom: 'Ille-et-Vilaine', total: 40 },
            { code: '29', nom: 'Finistère', secretStatistique: true },
            { code: '01', nom: 'Ain', secretStatistique: true },
          ])
        );
      });

      it("ne masque rien en l'absence de filtre", async () => {
        const observatoire = observatoireAvec({
          totalTestsMaturite: comptage(1),
          totalCyberdepartsValides: comptage(1),
          cyberdepartsValidesParDepartement: async () => [{ departement: '35', total: 1, organisations: 1 }],
        });

        const donnees = await observatoire.donneesOrganisations({});

        expect(donnees.testsMaturite).toHaveProperty('total', 3);
        expect(donnees.cyberdepartsValides).toHaveProperty(
          'parDepartement',
          expect.arrayContaining([{ code: '35', nom: 'Ille-et-Vilaine', total: 1 }])
        );
      });
    });

    const dateDesDemarches = async (dateDerniereExecution: Date | null) => {
      const observatoire = new ServiceObservatoire({
        adaptateurObservatoireMSS,
        adaptateurObservatoireMAC,
        adaptateurObservatoireMSC: {
          ...adaptateurObservatoireMSC,
          dateDerniereExecution: async () => dateDerniereExecution,
        },
        adaptateurObservatoireMenaceCyber,
      });
      return (await observatoire.donneesOrganisations({})).demarchesInitiees.date;
    };

    it('date les démarches initiées du nombre de diagnostics lorsque la mise à jour est plus récente', async () => {
      expect(await dateDesDemarches(new Date('2999-01-01'))).toStrictEqual(new Date('2026-02-15'));
    });

    it("ne date pas les démarches initiées tant que la mise à jour n'a jamais été exécutée", async () => {
      expect(await dateDesDemarches(null)).toBeNull();
    });

    describe("lorsqu'aucun nombre de diagnostics n'est connu", () => {
      const observatoireSansDiagnostics = () =>
        new ServiceObservatoire({
          adaptateurObservatoireMSS,
          adaptateurObservatoireMSC,
          adaptateurObservatoireMAC: { dernierNombreDeDiagnostics: async () => null },
          adaptateurObservatoireMenaceCyber,
        });

      it('affiche zéro diagnostic, sans date', async () => {
        const { diagnosticsCyberdepart } = await observatoireSansDiagnostics().donneesOrganisations({});

        expect(diagnosticsCyberdepart).toStrictEqual({ source: 'MesServicesCyber', date: null, total: 0 });
      });

      it('ne compte que les parcours rejoints dans les démarches initiées, datées de la mise à jour MSC', async () => {
        const { demarchesInitiees } = await observatoireSansDiagnostics().donneesOrganisations({});

        expect(demarchesInitiees).toStrictEqual({
          source: 'MesServicesCyber',
          date: new Date('2026-03-01T02:30:00.000Z'),
          total: 7,
        });
      });
    });
  });

  it('retourne les données de la cyber menace', () => {
    const observatoire = new ServiceObservatoire({
      adaptateurObservatoireMSS,
      adaptateurObservatoireMAC,
      adaptateurObservatoireMSC,
      adaptateurObservatoireMenaceCyber,
    });

    const donnees = observatoire.donneesMenaceCyber();

    expect(donnees).toStrictEqual(donneesMenaceCyber);
  });
});
