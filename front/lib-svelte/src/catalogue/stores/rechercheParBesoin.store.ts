import { get, writable } from 'svelte/store';

import { BesoinCyber } from '../Catalogue.types';
import type { Guide } from '../Guide.types';

const selectionBesoins = writable<BesoinCyber>(BesoinCyber.TOUS);

export const rechercheParBesoin = {
  subscribe: selectionBesoins.subscribe,
  set: selectionBesoins.set,
  reinitialise: () => selectionBesoins.set(BesoinCyber.TOUS),
  ok: (guide: Guide) => {
    const besoinSelectionne = get(selectionBesoins);
    if (besoinSelectionne === BesoinCyber.TOUS) {
      return true;
    }
    return guide.besoins.includes(besoinSelectionne);
  },
};
