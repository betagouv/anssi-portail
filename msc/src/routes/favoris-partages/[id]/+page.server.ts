import { chargeItemsFavoris } from '$lib/favoris/chargeItemsFavoris.server';

import type { PageServerLoad } from './$types';

async function chargeLePartage(locals: App.Locals, id: string) {
  try {
    const liste = await locals.favoris.partage(id);
    if (liste) {
      return { prenom: liste.prenom, items: await chargeItemsFavoris(liste.favorisPartages, locals.contenus) };
    }
  } catch (erreur) {
    locals.rapporteur.erreur(erreur, 'Chargement des favoris partagés');
  }
  return { prenom: '?', items: [] };
}

export const load: PageServerLoad = async ({ locals, params }) => {
  const [partage, favoris] = await Promise.all([
    chargeLePartage(locals, params.id),
    locals.sessionAuthentifiée()
      ? locals.favoris.liste().catch((erreur: unknown) => {
          locals.rapporteur.erreur(erreur, 'Chargement des favoris du compte');
          return undefined;
        })
      : undefined,
  ]);
  return { ...partage, favoris: favoris?.ids ?? [] };
};
