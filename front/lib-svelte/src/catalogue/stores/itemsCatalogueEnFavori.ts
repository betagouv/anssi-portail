import type { ListeFavoris } from '@favoris/favoris.store';

import type { ItemCyber } from '../Catalogue.types';
import type { Guide } from '../Guide.types';

export function listeItemsFavoris(listeFavoris: ListeFavoris, itemsDuCatalogue: ItemCyber[], guides: Guide[]) {
  const listeFavorisCatalogue = itemsDuCatalogue.filter((item) => listeFavoris.includes(item.id));
  const listeFavorisGuide = guides.filter((item) => listeFavoris.includes(item.id));
  return [...listeFavorisCatalogue, ...listeFavorisGuide];
}
