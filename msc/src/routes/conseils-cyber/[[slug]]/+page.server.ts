import { error } from '@sveltejs/kit';

import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  if (!params.slug) return { résumés: await locals.contenus.articles() };
  const page = await locals.contenus.article(params.slug);
  if (!page) error(404);
  return { ...page, organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals) };
};
