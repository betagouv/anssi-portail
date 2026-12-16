import { derived, get } from 'svelte/store';

import { catalogueStore } from './catalogue.store';
import { limitationRecherche } from './limitationRecherche';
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
    let resultats = $catalogueStore.items
      .filter(rechercheParBesoin.ok)
      .filter(rechercheParDroitAcces.ok)
      .filter(rechercheParTypologie.ok)
      .filter(rechercheParSource.ok)
      .filter(rechercheTextuelle.ok);
    if (get(limitationRecherche)) {
      resultats = resultats.slice(0, get(limitationRecherche));
    }
    return { resultats };
  }
);
