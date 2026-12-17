import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex('mesures').where('id', 'AUTH.1').update({
    titre: 'Modifier les mots de passe par défaut des équipements et logiciels avant de les utiliser',
  });
  await knex('mesures').where('id', 'FILTRE.8').update({
    titre: 'Utiliser un pare-feu pour bloquer les connexions suspectes avec internet',
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex('mesures').where('id', 'AUTH.1').update({
    titre: 'Modifiez les mots de passe par défaut des équipements et logiciels avant de les utiliser',
  });
  await knex('mesures').where('id', 'FILTRE.8').update({
    titre: 'Utilisez un pare-feu pour bloquer les connexions suspectes avec internet',
  });
}
