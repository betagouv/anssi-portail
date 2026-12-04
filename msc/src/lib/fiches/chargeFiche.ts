import { error } from '@sveltejs/kit';

import { fiches } from './registre';

export const chargeFiche = (collection: 'services' | 'ressources', slug: string) => {
  const id = `/${collection}/${slug}`;
  if (!Object.hasOwn(fiches, id)) error(404);
  const fiche = fiches[id];
  return {
    id,
    slug,
    fiche,
    seo: { titre: fiche.titreHtml, nom: fiche.nom, service: fiche.description, description: fiche.descriptionSeo },
  };
};
