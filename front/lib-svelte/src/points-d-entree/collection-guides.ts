import { hydrate } from 'svelte';

import CollectionGuides from '@catalogue/guides/CollectionGuides.svelte';

const cible = document.getElementById('collection-guides')!;
hydrate(CollectionGuides, {
  target: cible,
  props: JSON.parse(cible.dataset.props ?? '{}'),
});
