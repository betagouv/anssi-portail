import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  const page = await locals.contenus.contacts(params.region);
  if (!page) error(404);
  return { ...page, régions: locals.annuaire.régions };
};
