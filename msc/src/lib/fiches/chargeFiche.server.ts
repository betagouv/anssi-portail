import { error } from '@sveltejs/kit';

import { estFavoriDePage } from '$lib/favoris/estFavoriDePage.server';

import { fiches } from './registre';

export const chargeFiche = async (collection: 'services' | 'ressources', slug: string, locals: App.Locals) => {
  const id = `/${collection}/${slug}`;
  if (!Object.hasOwn(fiches, id)) error(404);
  const fiche = fiches[id];
  return {
    id,
    slug,
    fiche,
    estFavori: await estFavoriDePage(id, locals),
    seo: { titre: fiche.titreHtml, nom: fiche.nom, service: fiche.description, description: fiche.descriptionSeo },
  };
};
