import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
import type { Guide } from '$lib/catalogue/Guide.types';

export function listeItemsFavoris(listeFavoris: string[], itemsDuCatalogue: ItemCyber[], guides: Guide[]) {
  const listeFavorisCatalogue = itemsDuCatalogue.filter((item) => listeFavoris.includes(item.id));
  const listeFavorisGuide = guides.filter((item) => listeFavoris.includes(item.id));
  return [...listeFavorisCatalogue, ...listeFavorisGuide];
}
