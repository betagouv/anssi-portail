import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import FavorisPartages from '@favoris/FavorisPartages.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('favoris-partages');

mount(FavorisPartages, {
  target: cible,
  props: { itemsCyber },
});
