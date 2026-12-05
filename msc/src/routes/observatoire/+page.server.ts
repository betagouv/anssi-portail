import { error } from '@sveltejs/kit';

import { présenteDonnéesObservatoire } from '$lib/passerelles/observatoire';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.observatoireActivé) error(404);

  const référentiels = {
    régions: locals.annuaire.régions,
    départements: locals.annuaire.departements,
    secteurs: locals.annuaire.secteurs,
  };
  try {
    const données = présenteDonnéesObservatoire(await locals.chargeObservatoire({}));
    return { données, référentiels };
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement des données de l’observatoire');
    return { données: undefined, référentiels };
  }
};
