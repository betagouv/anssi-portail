import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import TableauDeBord from '@tableau-de-bord/TableauDeBord.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('tableau-de-bord');

mount(TableauDeBord, {
  target: cible,
  props: { itemsCyber },
});
