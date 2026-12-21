import { hydrate } from 'svelte';

import Guide from '@catalogue/guides/Guide.svelte';

const cible = document.getElementById('guide')!;
hydrate(Guide, {
  target: cible,
  props: JSON.parse(cible.dataset.props ?? '{}'),
});
