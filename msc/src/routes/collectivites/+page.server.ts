import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  guides: await locals.contenus.guidesPubliés(),
});
