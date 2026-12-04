import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  try {
    return { statistiques: await locals.miniTests.compteursEtRéactions() };
  } catch (erreur) {
    locals.rapporteur.erreur(erreur);
    return { statistiques: undefined };
  }
};
