import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  const page = await locals.contenus.guide(params.slug);
  if (!page) error(404);
  return page;
};
