import { error } from '@sveltejs/kit';

import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
import type { Guide } from '$lib/catalogue/Guide.types';
import { guidePourCarteItem } from '$lib/catalogue/guides/guide';
import { listeItemsFavoris } from '$lib/favoris/listeItemsFavoris';
import { itemsCyber } from '$lib/fiches/registre';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const liste = await locals.favoris.liste();
  if (!liste) error(500);
  const guides = liste.ids.some((id) => id.startsWith('/guides/'))
    ? (((await locals.contenus.guidesPubliés([])) ?? []) as Guide[])
    : [];
  return {
    items: listeItemsFavoris(liste.ids, itemsCyber as ItemCyber[], guides.map(guidePourCarteItem)),
    idListeFavoris: liste.idListeFavoris,
  };
};
