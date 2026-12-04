import type { Guide } from '$lib/catalogue/Guide.types';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  guides: ((await locals.contenus.guidesPubliés([])) ?? []) as Guide[],
});
