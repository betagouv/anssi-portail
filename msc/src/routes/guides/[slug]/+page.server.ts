import { error } from '@sveltejs/kit';

import { CollectionGuide, type Guide } from '$lib/catalogue/Guide.types';
import { guidePourCarteItem } from '$lib/catalogue/guides/guide';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
  const page = await locals.contenus.guide(params.slug);
  if (!page) error(404);
  if (!page.publié) return { seo: page.seo };

  const guide = guidePourCarteItem(page.guideInitial as Guide);
  const aDesCollections = guide.collections.some((collection) => collection !== CollectionGuide.AUTRE);
  let guidesDeMêmesCollections: Guide[] | undefined;
  if (aDesCollections) {
    try {
      const guides = await locals.contenus.guidesDeMêmesCollections(params.slug);
      guidesDeMêmesCollections = ((guides ?? []) as Guide[]).map(guidePourCarteItem);
    } catch (erreur) {
      locals.rapporteur.erreur(erreur, 'Chargement des guides des mêmes collections');
      guidesDeMêmesCollections = [];
    }
  }
  return { seo: page.seo, guide, guidesDeMêmesCollections };
};
