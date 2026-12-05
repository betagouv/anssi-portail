import type { Guide } from '$lib/catalogue/Guide.types';
import type { Exigence } from '$lib/nis2/exigence.type';

import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  exigences: (await locals.chargeExigencesNis2()) as Exigence[],
  organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals),
  guides: ((await locals.contenus.guidesPubliés([])) ?? []) as Guide[],
});
