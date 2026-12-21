import { derived } from 'svelte/store';

import { BesoinCyber } from '../Catalogue.types';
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
  ([$catalogueStore, $rechercheParBesoin]) => {
    const items =
      $rechercheParBesoin === BesoinCyber.TOUS
        ? $catalogueStore.items
        : ($catalogueStore.ordreParBesoin?.[$rechercheParBesoin] ?? [])
            .map((id) => $catalogueStore.items.find((item) => item.id === id))
            .filter((item) => item !== undefined);
    const resultats = items
      .filter(rechercheParDroitAcces.ok)
      .filter(rechercheParTypologie.ok)
      .filter(rechercheParSource.ok)
      .filter(rechercheTextuelle.ok);
    return { resultats };
  }
);
