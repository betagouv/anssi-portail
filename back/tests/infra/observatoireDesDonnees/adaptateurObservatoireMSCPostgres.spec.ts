import { Knex } from 'knex';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { FiltresObservatoire } from '@metier/observatoire.js';
import { AdaptateurObservatoireMSCPostgres } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSCPostgres.js';

import { creeBddObservatoirePourLesTests } from './bddObservatoirePourLesTests.js';

const SANS_FILTRE = {};

describe("L'adaptateur PostgreSQL de l'observatoire des données de MSC", () => {
  let knex: Knex;
  let trx: Knex.Transaction;

  const desTests = (tests: { type_test: string; niveau: string | null }[]) =>
    trx('msc.tests_realises').insert(tests.map((test, index) => ({ id_hash: `test-${index}`, ...test })));

  const desUtilisateurs = (nombre: number) =>
    trx('msc.utilisateurs').insert(Array.from({ length: nombre }, (_, index) => ({ id_hash: `utilisateur-${index}` })));

  const desDates = (table: string, dates: string[], colonnes: Record<string, unknown> = {}) =>
    trx(table).insert(dates.map((date, index) => ({ id_hash_utilisateur: `utilisateur-${index}`, date, ...colonnes })));

  beforeAll(async () => {
    knex = await creeBddObservatoirePourLesTests();
  });

  beforeEach(async () => {
    trx = await knex.transaction();
  });

  afterEach(async () => {
    await trx.rollback();
  });

  afterAll(async () => {
    await knex.destroy();
  });

  it('compte uniquement les tests de maturité', async () => {
    await desTests([
      { type_test: 'maturité cyber', niveau: 'Émergent' },
      { type_test: 'maturité cyber', niveau: null },
      { type_test: 'hameçonnage', niveau: null },
    ]);

    const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite(SANS_FILTRE);

    expect(comptage.total).toBe(2);
  });

  it('répartit les tests de maturité par niveau, du plus faible au plus élevé', async () => {
    await desTests([
      { type_test: 'maturité cyber', niveau: 'Optimal' },
      { type_test: 'maturité cyber', niveau: 'Émergent' },
      { type_test: 'maturité cyber', niveau: 'Insuffisant' },
      { type_test: 'maturité cyber', niveau: 'Émergent' },
      { type_test: 'maturité cyber', niveau: null },
      { type_test: 'vrai-faux', niveau: 'Optimal' },
    ]);

    const parNiveau = await new AdaptateurObservatoireMSCPostgres(trx).testsMaturiteParNiveau(SANS_FILTRE);

    expect(parNiveau).toStrictEqual([
      { niveau: 'Insuffisant', total: 1 },
      { niveau: 'Émergent', total: 2 },
      { niveau: 'Optimal', total: 1 },
    ]);
  });

  describe('concernant les tests de sensibilisation', () => {
    it('compte les tests de tous les types, avec ou sans compte', async () => {
      await desUtilisateurs(1);
      await trx('msc.tests_realises').insert([
        { id_hash: 'test-1', type_test: 'maturité cyber', id_hash_utilisateur: 'utilisateur-0' },
        { id_hash: 'test-2', type_test: 'hameçonnage' },
      ]);

      const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsSensibilisation(SANS_FILTRE);

      expect(comptage).toStrictEqual({ total: 2, organisations: 1 });
    });

    it('les cumule mois par mois, y compris les mois sans test', async () => {
      await trx('msc.tests_realises').insert([
        { id_hash: 'test-1', type_test: 'maturité cyber', date_realisation: '2026-01-31' },
        { id_hash: 'test-2', type_test: 'vrai-faux', date_realisation: '2026-01-01' },
        { id_hash: 'test-3', type_test: 'exposition', date_realisation: '2026-03-01' },
      ]);

      const cumul = await new AdaptateurObservatoireMSCPostgres(trx).cumulMensuelTestsSensibilisation(SANS_FILTRE);

      expect(cumul).toStrictEqual([
        { mois: '2026-01', cumul: 2 },
        { mois: '2026-02', cumul: 2 },
        { mois: '2026-03', cumul: 3 },
      ]);
    });

    it("renvoie un cumul vide en l'absence de test", async () => {
      const cumul = await new AdaptateurObservatoireMSCPostgres(trx).cumulMensuelTestsSensibilisation(SANS_FILTRE);

      expect(cumul).toStrictEqual([]);
    });
  });

  it('compte les parcours rejoints', async () => {
    await desUtilisateurs(2);
    await desDates('msc.parcours_rejoints', ['2026-01-01', '2026-02-01']);

    const total = await new AdaptateurObservatoireMSCPostgres(trx).totalParcoursRejoints();

    expect(total).toBe(2);
  });

  describe('concernant les niveaux Cyberdépart validés', () => {
    beforeEach(async () => {
      await desUtilisateurs(3);
      await desDates('msc.badges_cyberdepart', ['2026-01-01', '2026-01-31', '2026-02-01']);
    });

    it('les compte', async () => {
      const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalCyberdepartsValides(SANS_FILTRE);

      expect(comptage).toStrictEqual({ total: 3, organisations: 3 });
    });

    it('les cumule mois par mois', async () => {
      const cumul = await new AdaptateurObservatoireMSCPostgres(trx).cumulMensuelCyberdepartsValides(SANS_FILTRE);

      expect(cumul).toStrictEqual([
        { mois: '2026-01', cumul: 2 },
        { mois: '2026-02', cumul: 3 },
      ]);
    });
  });

  describe('concernant la répartition par département', () => {
    beforeEach(async () => {
      await trx('msc.utilisateurs').insert([
        { id_hash: 'utilisateur-0', departement: '35' },
        { id_hash: 'utilisateur-1', departement: '35' },
        { id_hash: 'utilisateur-2', departement: '2A' },
        { id_hash: 'utilisateur-3', departement: null },
      ]);
    });

    it('compte les niveaux Cyberdépart validés de chaque département, sans les utilisateurs sans département', async () => {
      await desDates('msc.badges_cyberdepart', ['2026-01-01', '2026-01-01', '2026-01-01', '2026-01-01']);

      const parDepartement = await new AdaptateurObservatoireMSCPostgres(trx).cyberdepartsValidesParDepartement(
        SANS_FILTRE
      );

      expect(parDepartement).toStrictEqual([
        { departement: '2A', total: 1, organisations: 1 },
        { departement: '35', total: 2, organisations: 2 },
      ]);
    });

    it('compte les complétions de chaque département pour le seuil demandé', async () => {
      await desDates('msc.completions_parcours', ['2026-01-01', '2026-01-01', '2026-01-01'], { seuil: 50 });
      await desDates('msc.completions_parcours', ['2026-02-01'], { seuil: 80 });

      const parDepartement = await new AdaptateurObservatoireMSCPostgres(trx).completionsParDepartement(
        80,
        SANS_FILTRE
      );

      expect(parDepartement).toStrictEqual([{ departement: '35', total: 1, organisations: 1 }]);
    });
  });

  describe('concernant les complétions du parcours', () => {
    beforeEach(async () => {
      await desUtilisateurs(2);
      await desDates('msc.completions_parcours', ['2026-01-01', '2026-02-01'], { seuil: 50 });
      await desDates('msc.completions_parcours', ['2026-03-01'], { seuil: 80 });
    });

    it('ne compte que celles du seuil demandé', async () => {
      const adaptateur = new AdaptateurObservatoireMSCPostgres(trx);

      expect(await adaptateur.totalCompletions(50, SANS_FILTRE)).toStrictEqual({ total: 2, organisations: 2 });
      expect(await adaptateur.totalCompletions(80, SANS_FILTRE)).toStrictEqual({ total: 1, organisations: 1 });
      expect(await adaptateur.totalCompletions(100, SANS_FILTRE)).toStrictEqual({ total: 0, organisations: 0 });
    });

    it('ne cumule mois par mois que celles du seuil demandé', async () => {
      const cumul = await new AdaptateurObservatoireMSCPostgres(trx).cumulMensuelCompletions(50, SANS_FILTRE);

      expect(cumul).toStrictEqual([
        { mois: '2026-01', cumul: 1 },
        { mois: '2026-02', cumul: 2 },
      ]);
    });
  });

  describe('concernant les filtres', () => {
    beforeEach(async () => {
      await trx('msc.utilisateurs').insert([
        { id_hash: 'parisien', region: '11', departement: '75', secteur_activite: 'C', taille_organisation: 'TPE' },
        {
          id_hash: 'altoséquanais',
          region: '11',
          departement: '92',
          secteur_activite: 'L',
          taille_organisation: 'PME',
        },
        {
          id_hash: 'breton',
          region: '53',
          departement: '35',
          secteur_activite: 'C',
          type_organisation: 'collectivite',
        },
        { id_hash: 'corse', region: '94', departement: '2A', secteur_activite: 'O', type_organisation: 'association' },
      ]);
      await trx('msc.badges_cyberdepart').insert(
        ['parisien', 'altoséquanais', 'breton', 'corse'].map((id_hash_utilisateur) => ({
          id_hash_utilisateur,
          date: '2026-01-01',
        }))
      );
    });

    const cyberdepartsValidesAvec = async (filtres: FiltresObservatoire) =>
      (await new AdaptateurObservatoireMSCPostgres(trx).totalCyberdepartsValides(filtres)).total;

    it('filtrent par région', async () => {
      expect(await cyberdepartsValidesAvec({ region: 'FR-IDF' })).toBe(2);
    });

    it('filtrent par département', async () => {
      expect(await cyberdepartsValidesAvec({ departement: '92' })).toBe(1);
    });

    it("filtrent par secteur d'activité", async () => {
      expect(await cyberdepartsValidesAvec({ secteurActivite: 'C' })).toBe(2);
    });

    it("filtrent par taille d'organisation", async () => {
      expect(await cyberdepartsValidesAvec({ typesOrganisation: ['TPE'] })).toBe(1);
    });

    it("filtrent par catégorie d'organisation", async () => {
      expect(await cyberdepartsValidesAvec({ typesOrganisation: ['association'] })).toBe(1);
    });

    it("cumulent les types d'organisation sélectionnés", async () => {
      expect(await cyberdepartsValidesAvec({ typesOrganisation: ['TPE', 'PME', 'collectivite'] })).toBe(3);
    });

    it('se combinent entre eux', async () => {
      expect(await cyberdepartsValidesAvec({ secteurActivite: 'C', typesOrganisation: ['PME', 'collectivite'] })).toBe(
        1
      );
    });

    describe('concernant les tests réalisés', () => {
      beforeEach(async () => {
        await trx('msc.utilisateurs').insert({ id_hash: 'sans-profil' });
      });

      const unTest = (id_hash: string, colonnes: Record<string, unknown> = {}) =>
        trx('msc.tests_realises').insert({ id_hash, type_test: 'maturité cyber', niveau: 'Optimal', ...colonnes });

      it('excluent les tests sans profil, ni dans le compte ni déclaré', async () => {
        await unTest('test-parisien', { id_hash_utilisateur: 'parisien' });
        await unTest('test-anonyme');
        await unTest('test-sans-profil', { id_hash_utilisateur: 'sans-profil' });
        const adaptateur = new AdaptateurObservatoireMSCPostgres(trx);

        expect(await adaptateur.totalTestsSensibilisation({ region: 'FR-IDF' })).toStrictEqual({
          total: 1,
          organisations: 1,
        });
        expect(await adaptateur.totalTestsMaturite({ region: 'FR-IDF' })).toStrictEqual({ total: 1, organisations: 1 });
        expect(await adaptateur.testsMaturiteParNiveau({ region: 'FR-IDF' })).toStrictEqual([
          { niveau: 'Optimal', total: 1 },
        ]);
      });

      it('se rabattent sur la région déclarée dans le test quand le compte est absent ou sans profil', async () => {
        await unTest('test-anonyme', { region_declaree: '11' });
        await unTest('test-sans-profil', { id_hash_utilisateur: 'sans-profil', region_declaree: '11' });
        await unTest('test-anonyme-breton', { region_declaree: '53' });

        const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite({ region: 'FR-IDF' });

        expect(comptage).toStrictEqual({ total: 2, organisations: 1 });
      });

      it("se rabattent sur le secteur d'activité déclaré dans le test", async () => {
        await unTest('test-anonyme', { secteur_activite_declare: 'C' });
        await unTest('test-sans-profil', { id_hash_utilisateur: 'sans-profil', secteur_activite_declare: 'C' });
        await unTest('test-anonyme-autre-secteur', { secteur_activite_declare: 'L' });

        const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite({ secteurActivite: 'C' });

        expect(comptage.total).toBe(2);
      });

      it("se rabattent sur la taille d'organisation déclarée dans le test", async () => {
        await unTest('test-anonyme', { taille_organisation_declaree: 'TPE' });
        await unTest('test-sans-profil', { id_hash_utilisateur: 'sans-profil', taille_organisation_declaree: 'TPE' });
        await unTest('test-anonyme-pme', { taille_organisation_declaree: 'PME' });

        const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite({
          typesOrganisation: ['TPE', 'association'],
        });

        expect(comptage.total).toBe(2);
      });

      it('préfèrent le profil du compte à celui déclaré dans le test', async () => {
        await unTest('test-parisien', {
          id_hash_utilisateur: 'parisien',
          region_declaree: '53',
          secteur_activite_declare: 'L',
          taille_organisation_declaree: 'PME',
        });
        const adaptateur = new AdaptateurObservatoireMSCPostgres(trx);

        expect((await adaptateur.totalTestsMaturite({ region: 'FR-BRE' })).total).toBe(0);
        expect((await adaptateur.totalTestsMaturite({ secteurActivite: 'L' })).total).toBe(0);
        expect((await adaptateur.totalTestsMaturite({ typesOrganisation: ['PME'] })).total).toBe(0);
        expect(
          (await adaptateur.totalTestsMaturite({ region: 'FR-IDF', secteurActivite: 'C', typesOrganisation: ['TPE'] }))
            .total
        ).toBe(1);
      });

      it("n'ont pas de repli pour le département", async () => {
        await unTest('test-anonyme', { region_declaree: '11' });

        const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite({ departement: '75' });

        expect(comptage.total).toBe(0);
      });

      it("s'appliquent au cumul mensuel des tests de sensibilisation", async () => {
        await unTest('test-anonyme', { region_declaree: '11', date_realisation: '2026-03-15' });

        const cumul = await new AdaptateurObservatoireMSCPostgres(trx).cumulMensuelTestsSensibilisation({
          region: 'FR-IDF',
        });

        expect(cumul).toStrictEqual([{ mois: '2026-03', cumul: 1 }]);
      });
    });

    it('filtrent une région à un chiffre INSEE comme la Guadeloupe', async () => {
      await trx('msc.utilisateurs').insert({ id_hash: 'guadeloupéen', region: '01' });
      await trx('msc.badges_cyberdepart').insert({ id_hash_utilisateur: 'guadeloupéen', date: '2026-01-01' });

      expect(await cyberdepartsValidesAvec({ region: 'FR-971' })).toBe(1);
    });

    it("s'appliquent aux complétions du parcours", async () => {
      await trx('msc.completions_parcours').insert([
        { id_hash_utilisateur: 'parisien', seuil: 50, date: '2026-01-01' },
        { id_hash_utilisateur: 'breton', seuil: 50, date: '2026-02-01' },
      ]);
      const adaptateur = new AdaptateurObservatoireMSCPostgres(trx);

      expect(await adaptateur.totalCompletions(50, { region: 'FR-BRE' })).toStrictEqual({ total: 1, organisations: 1 });
      expect(await adaptateur.cumulMensuelCompletions(50, { region: 'FR-BRE' })).toStrictEqual([
        { mois: '2026-02', cumul: 1 },
      ]);
      expect(await adaptateur.completionsParDepartement(50, { region: 'FR-BRE' })).toStrictEqual([
        { departement: '35', total: 1, organisations: 1 },
      ]);
    });

    it("s'appliquent à la répartition par département des niveaux Cyberdépart validés", async () => {
      const parDepartement = await new AdaptateurObservatoireMSCPostgres(trx).cyberdepartsValidesParDepartement({
        typesOrganisation: ['association'],
      });

      expect(parDepartement).toStrictEqual([{ departement: '2A', total: 1, organisations: 1 }]);
    });
  });

  it('compte les organisations distinctes, une même organisation pouvant figurer plusieurs fois', async () => {
    await desUtilisateurs(2);
    await trx('msc.tests_realises').insert([
      { id_hash: 'test-1', type_test: 'maturité cyber', id_hash_utilisateur: 'utilisateur-0' },
      { id_hash: 'test-2', type_test: 'maturité cyber', id_hash_utilisateur: 'utilisateur-0' },
      { id_hash: 'test-3', type_test: 'maturité cyber', id_hash_utilisateur: 'utilisateur-1' },
    ]);

    const comptage = await new AdaptateurObservatoireMSCPostgres(trx).totalTestsMaturite(SANS_FILTRE);

    expect(comptage).toStrictEqual({ total: 3, organisations: 2 });
  });

  it('renvoie la date de la dernière exécution de la mise à jour', async () => {
    await trx('msc.executions').insert([
      { date_execution: new Date('2026-11-24T02:30:00.000Z') },
      { date_execution: new Date('2026-11-25T02:30:00.000Z') },
    ]);

    const date = await new AdaptateurObservatoireMSCPostgres(trx).dateDerniereExecution();

    expect(date).toStrictEqual(new Date('2026-11-25T02:30:00.000Z'));
  });

  it("renvoie null lorsque la mise à jour n'a jamais été exécutée", async () => {
    const date = await new AdaptateurObservatoireMSCPostgres(trx).dateDerniereExecution();

    expect(date).toBeNull();
  });
});
