import { get, writable } from 'svelte/store';

import { BesoinCyber } from '../Catalogue.types';

const selectionBesoins = writable<BesoinCyber>(BesoinCyber.TOUS);

export const rechercheParBesoin = {
  subscribe: selectionBesoins.subscribe,
  set: selectionBesoins.set,
  reinitialise: () => selectionBesoins.set(BesoinCyber.TOUS),
  ok: (item: { besoins: BesoinCyber[] }) => {
    const besoinSelectionne = get(selectionBesoins);
    if (besoinSelectionne === BesoinCyber.TOUS) {
      return true;
    }
    return item.besoins.includes(besoinSelectionne);
  },
};
