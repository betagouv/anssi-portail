import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals),
});
