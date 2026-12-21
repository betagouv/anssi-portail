import { writable } from 'svelte/store';

import type { ItemCyber, OrdreParBesoin } from '../Catalogue.types';

const { subscribe, set } = writable<{ items: ItemCyber[]; ordreParBesoin?: OrdreParBesoin }>({ items: [] });

export const catalogueStore = {
  subscribe,
  initialise: (itemsCyber: ItemCyber[], ordreParBesoin?: OrdreParBesoin) => {
    set({ items: [...itemsCyber], ordreParBesoin });
  },
};
