import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  if (!params.slug) return { résumés: await locals.contenus.articles() };
  const page = await locals.contenus.article(params.slug);
  if (!page) error(404);
  return page;
};
