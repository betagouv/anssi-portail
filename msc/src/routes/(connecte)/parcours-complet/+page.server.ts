import { error } from '@sveltejs/kit';

import type { Module } from '$lib/parcours-securisation/mesures/mesure';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const réponse = await locals.parcours.parcoursComplet();
  if (!réponse.ok) error(réponse.status);
  const { modules }: { modules: Module[] } = await réponse.json();
  return {
    modules: modules.map(({ mesures, ...module }) => ({
      ...module,
      mesures: mesures.map(({ id, titre, estPriseEnCompte }) => ({ id, titre, estPriseEnCompte })),
    })),
  };
};
