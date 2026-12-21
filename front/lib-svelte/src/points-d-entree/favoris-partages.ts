import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import { catalogueStore } from '@catalogue/stores/catalogue.store';
import FavorisPartages from '@favoris/FavorisPartages.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('favoris-partages');

catalogueStore.initialise(itemsCyber);

mount(FavorisPartages, {
  target: cible,
});
