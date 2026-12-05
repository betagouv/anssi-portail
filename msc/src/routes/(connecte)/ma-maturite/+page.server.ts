import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ depends, locals }) => {
  depends('msc:resultats-maturite');
  const résultat = await locals.maturité.dernierRésultat();
  return {
    dernierRésultat: résultat
      ? { dateRealisation: résultat.dateRealisation, idNiveau: résultat.idNiveau, organisation: résultat.organisation }
      : undefined,
  };
};
