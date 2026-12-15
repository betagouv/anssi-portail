import type { Knex } from 'knex';

const contrainteEmailHaché = 'resultats_test_email_utilisateur_hache_obligatoire';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('resultats_test', (table) => {
    table.dropChecks(contrainteEmailHaché);
  });
}

export async function down(_knex: Knex): Promise<void> {}
