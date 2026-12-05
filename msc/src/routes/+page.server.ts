import { redirect } from '@sveltejs/kit';

import { chargeStatistiquesDePage } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (locals.espaceConnectéActivé && (await locals.chargeProfilNavigation())) {
    redirect(302, '/tableau-de-bord');
  }
  return chargeStatistiquesDePage({ locals });
};
