import { chargeFiche } from '$lib/fiches/chargeFiche';
import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
  const fiche = chargeFiche('ressources', params.slug);
  if (params.slug !== 'reflexes-cyber') return fiche;
  return { ...fiche, organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals) };
};
