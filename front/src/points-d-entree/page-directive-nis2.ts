import { hydrate } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import Page from '@nis2/PageNis2.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('page-directive-nis2');

hydrate(Page, {
  target: cible,
  props: {
    itemsCyber,
  },
});
