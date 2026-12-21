import { hydrate } from 'svelte';

import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';
import Page from '@protection/collectivites/PresentationCollectivites.svelte';

const { cible, itemsCyber } = lisPropsRessourcesCyber('collectivites');

hydrate(Page, {
  target: cible,
  props: { itemsCyber },
});
