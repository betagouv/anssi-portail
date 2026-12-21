import { derived } from 'svelte/store';

import { catalogueStore } from './catalogue.store';
import { rechercheParBesoin } from './rechercheParBesoin.store';
import { rechercheParDroitAcces } from './rechercheParDroitAcces.store';
import { rechercheParSource } from './rechercheParSource.store';
import { rechercheParTypologie } from './rechercheParTypologie.store';
import { rechercheTextuelle } from './rechercheTextuelle.store';

export const catalogueFiltre = derived(
  [
    catalogueStore,
    rechercheParBesoin,
    rechercheParDroitAcces,
    rechercheParTypologie,
    rechercheParSource,
    rechercheTextuelle,
  ],
  ([$catalogueStore]) => {
    const resultats = $catalogueStore.items
      .filter(rechercheParBesoin.ok)
      .filter(rechercheParDroitAcces.ok)
      .filter(rechercheParTypologie.ok)
      .filter(rechercheParSource.ok)
      .filter(rechercheTextuelle.ok);
    return { resultats };
  }
);
