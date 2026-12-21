import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import MesFavoris from '@favoris/MesFavoris.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('favoris');

mount(MesFavoris, {
  target: cible,
  props: { itemsCyber },
});
