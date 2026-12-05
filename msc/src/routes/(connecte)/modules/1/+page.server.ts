import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  module: await locals.parcours.chargeModule(1),
});
