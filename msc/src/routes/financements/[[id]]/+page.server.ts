import { error, redirect } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
  if (!params.id) {
    const id = url.searchParams.get('idFinancement');
    if (id) redirect(301, '/financements/' + id);
    return { financements: await locals.listeFinancements(), régions: locals.annuaire.régions };
  }
  const page = await locals.contenus.financement(params.id);
  if (!page) error(404);
  return page;
};
