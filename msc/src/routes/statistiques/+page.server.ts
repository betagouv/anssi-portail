import { présenteStatistiques } from '$lib/passerelles/statistiquesMSC';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  statistiques: présenteStatistiques(await locals.chargeStatistiques()),
  régions: locals.annuaire.régions,
  secteurs: locals.annuaire.secteurs,
  tranchesEffectif: locals.annuaire.tranchesEffectifEtablissement,
});
