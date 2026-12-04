import type { Guide } from '$msc/catalogue/Guide.types';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  guides: (await locals.chargeGuidesCatalogue()) as Guide[],
});
