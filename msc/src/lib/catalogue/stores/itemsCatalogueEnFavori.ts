import { derived } from 'svelte/store';

import { listeItemsFavoris } from '$lib/favoris/listeItemsFavoris';
import { favorisStore } from '$lib/stores/favoris.store';

import { catalogueStore } from './catalogue.store';
import { guidesStore } from './guides/guides.store';

export const itemsCatalogueEnFavori = derived(
  [catalogueStore, guidesStore, favorisStore],
  ([$catalogueStore, $guidesStore, $favorisStore]) => {
    return listeItemsFavoris($favorisStore, $catalogueStore.items, $guidesStore);
  }
);
