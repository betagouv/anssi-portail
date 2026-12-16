import { writable } from 'svelte/store';

import type { ItemCyber } from '../Catalogue.types';

const { subscribe, set } = writable<{ items: ItemCyber[] }>({ items: [] });

export const catalogueStore = {
  subscribe,
  initialise: (itemsCyber: ItemCyber[]) => {
    set({ items: [...itemsCyber] });
  },
};
