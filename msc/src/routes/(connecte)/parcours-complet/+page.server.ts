import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const modules = await locals.parcours.chargeParcoursComplet();
  if (!modules) error(500);
  return {
    modules: modules.map(({ mesures, ...module }) => ({
      ...module,
      mesures: mesures.map(({ id, titre, estPriseEnCompte }) => ({ id, titre, estPriseEnCompte })),
    })),
  };
};
