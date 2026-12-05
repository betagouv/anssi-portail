import type { Guide } from '$lib/catalogue/Guide.types';
import type { Exigence } from '$lib/nis2/exigence.type';
import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const [exigences, guides, organisationsAccompagnées] = await Promise.all([
    locals.chargeExigencesNis2(),
    locals.contenus.guidesPubliés(),
    chargeNombreOrganisationsAccompagnées(locals),
  ]);
  return { exigences: exigences as Exigence[], guides: (guides ?? []) as Guide[], organisationsAccompagnées };
};
