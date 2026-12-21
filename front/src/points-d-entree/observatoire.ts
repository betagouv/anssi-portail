import '@graphiques/dsfrChart';

import { hydrate } from 'svelte';

import Observatoire from '@observatoire/Observatoire.svelte';

hydrate(Observatoire, {
  target: document.getElementById('observatoire')!,
});
