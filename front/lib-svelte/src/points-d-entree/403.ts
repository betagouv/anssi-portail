import { hydrate } from 'svelte';

import Page403 from '@ui/403.svelte';

hydrate(Page403, {
  target: document.getElementById('403')!,
});
