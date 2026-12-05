import { error } from '@sveltejs/kit';

import { chargeItemsFavoris } from '$lib/favoris/chargeItemsFavoris.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const liste = await locals.favoris.liste();
  if (!liste) error(500);
  return {
    items: await chargeItemsFavoris(liste.ids, locals.contenus),
    idListeFavoris: liste.idListeFavoris,
  };
};
