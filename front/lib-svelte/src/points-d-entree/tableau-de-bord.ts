import { mount } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import { catalogueStore } from '@catalogue/stores/catalogue.store';
import TableauDeBord from '@tableau-de-bord/TableauDeBord.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('tableau-de-bord');

catalogueStore.initialise(itemsCyber);

mount(TableauDeBord, {
  target: cible,
});
