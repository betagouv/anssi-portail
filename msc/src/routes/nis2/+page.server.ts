import type { Guide } from '$msc/catalogue/Guide.types';
import type { Exigence } from '$msc/nis2/exigence.type';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  exigences: (await locals.chargeExigencesNis2()) as Exigence[],
  guides: (await locals.chargeGuidesCatalogue()) as Guide[],
});
