import { creeBddObservatoirePourLesTests } from '#tests/support/infra/observatoireDesDonnees/bddObservatoirePourLesTests';
import { Knex } from 'knex';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { AdaptateurObservatoireMACPostgres } from '@infra/observatoireDesDonnees/adaptateurObservatoireMACPostgres.js';

describe("L'adaptateur PostgreSQL de l'observatoire des données de MAC", () => {
  let knex: Knex;
  let trx: Knex.Transaction;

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

  it('renvoie le nombre de diagnostics le plus récent', async () => {
    await trx('mac.diagnostics').insert([
      { nombre_de_diags: 7280, date_donnee: '2026-11-09' },
      { nombre_de_diags: 7512, date_donnee: '2026-11-30' },
      { nombre_de_diags: 7400, date_donnee: '2026-11-20' },
    ]);

    const diagnostics = await new AdaptateurObservatoireMACPostgres(trx).dernierNombreDeDiagnostics();

    expect(diagnostics).toStrictEqual({ total: 7512, date: new Date('2026-11-30') });
  });

  it("renvoie null lorsqu'aucun nombre de diagnostics n'est connu", async () => {
    const diagnostics = await new AdaptateurObservatoireMACPostgres(trx).dernierNombreDeDiagnostics();

    expect(diagnostics).toBeNull();
  });
});
