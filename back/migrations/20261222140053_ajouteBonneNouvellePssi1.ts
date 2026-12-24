import type { Knex } from 'knex';

const ACTION_FACILE_A_FAIRE = 'Notre générateur vous guide pas à pas et produit un document prêt à faire signer.';
const TITRE_PROCEDURE = 'Rédigez votre PSSI pas à pas';
const ANCIEN_TITRE_PROCEDURE = 'Formaliser une PSSI';

export async function up(knex: Knex): Promise<void> {
  await knex('mesures').where('id', 'PSSI.1').update({ action_facile_a_faire: ACTION_FACILE_A_FAIRE });
  await knex('procedures').where('id_mesure', 'PSSI.1').update({ titre: TITRE_PROCEDURE });
}

export async function down(knex: Knex): Promise<void> {
  await knex('mesures').where('id', 'PSSI.1').update({ action_facile_a_faire: null });
  await knex('procedures').where('id_mesure', 'PSSI.1').update({ titre: ANCIEN_TITRE_PROCEDURE });
}
