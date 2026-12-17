import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import { catalogueStore } from '@catalogue/stores/catalogue.store';
import MesFavoris from '@favoris/MesFavoris.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('favoris');

catalogueStore.initialise(itemsCyber);

mount(MesFavoris, {
  target: cible,
});
