import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => ({
  seo: { nom: 'Module', titre: 'Module | MesServicesCyber' },
  module: await locals.parcours.chargeModule(Number.parseInt(params.id)),
});
