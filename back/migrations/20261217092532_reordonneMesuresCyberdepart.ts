import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await réordonneMesuresCyberdépart(knex, [
    'MALWARE.3',
    'MCO_MCS.5',
    'AUTH.1',
    'RECENSEMENT.1',
    'CONTINU.1',
    'FILTRE.8',
    'AUTH.4',
    'CRISE.8',
    'RH.2',
    'COMPADMIN.10',
    'ANNUAIRE.1',
    'EXO.1',
  ]);
}

export async function down(knex: Knex): Promise<void> {
  await réordonneMesuresCyberdépart(knex, [
    'CONTINU.1',
    'AUTH.1',
    'CRISE.8',
    'MALWARE.3',
    'RECENSEMENT.1',
    'MCO_MCS.5',
    'RH.2',
    'AUTH.4',
    'FILTRE.8',
    'COMPADMIN.10',
    'EXO.1',
    'ANNUAIRE.1',
  ]);
}

async function réordonneMesuresCyberdépart(knex: Knex, idsMesures: string[]): Promise<void> {
  for (const [index, id] of idsMesures.entries()) {
    await knex('mesures')
      .where({ id, id_module: 1 })
      .update({ ordre: 20 + index * 10 });
  }
}
