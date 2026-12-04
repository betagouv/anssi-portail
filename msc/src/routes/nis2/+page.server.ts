import type { Guide } from '$lib/catalogue/Guide.types';
import type { Exigence } from '$lib/nis2/exigence.type';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  exigences: (await locals.chargeExigencesNis2()) as Exigence[],
  guides: (await locals.chargeGuidesCatalogue()) as Guide[],
});
