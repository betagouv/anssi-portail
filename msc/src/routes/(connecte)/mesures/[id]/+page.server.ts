import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => ({
  seo: { nom: 'Mesure de sécurité', titre: 'Mesure de sécurité | MesServicesCyber' },
  mesure: await locals.parcours.chargeMesure(params.id),
});
