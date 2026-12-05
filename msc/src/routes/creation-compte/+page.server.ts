import { redirect } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  const jetons = url.searchParams.getAll('token');
  if (jetons.length !== 1 || !jetons[0]) redirect(303, '/erreur');
  const informations = await locals.comptes.informationsCréation(jetons[0]);
  if (!informations) redirect(303, '/erreur');
  return {
    informationsProfessionnelles: {
      nom: informations.nom,
      prenom: informations.prenom,
      email: informations.email,
      organisation: informations.organisation,
      telephone: informations.telephone,
    },
    departements: informations.organisation ? [] : locals.annuaire.departements,
  };
};
