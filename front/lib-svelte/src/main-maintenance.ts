import { hydrate } from 'svelte';

import Maintenance from '@maintenance/Maintenance.svelte';

hydrate(Maintenance, {
  target: document.getElementById('maintenance')!,
});
