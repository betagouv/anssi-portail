import { chargeFiche } from '$lib/fiches/chargeFiche.server';
import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const fiche = await chargeFiche('ressources', params.slug, locals);
  if (params.slug !== 'reflexes-cyber') return fiche;
  return { ...fiche, organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals) };
};
