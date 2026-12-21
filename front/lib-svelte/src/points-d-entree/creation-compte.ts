import { hydrate } from 'svelte';

import CreationCompte from '@creation-compte/CreationCompte.svelte';

hydrate(CreationCompte, {
  target: document.getElementById('creation-compte')!,
  context: new Map([['location', new URL(window.location.href)]]),
});
