import { hydrate } from 'svelte';

import Catalogue from '@catalogue/Catalogue.svelte';
import { lisPropsRessourcesCyber } from '@catalogue/lisPropsRessourcesCyber';

const { cible, itemsCyber, guides, ordreParBesoin, collectionsGuides } = lisPropsRessourcesCyber('catalogue');

hydrate(Catalogue, {
  target: cible,
  props: { itemsCyber, guides, ordreParBesoin, collectionsGuides },
});
