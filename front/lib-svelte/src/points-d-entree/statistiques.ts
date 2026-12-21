import { hydrate } from 'svelte';

import Statistiques from '@statistiques/Statistiques.svelte';

hydrate(Statistiques, {
  target: document.getElementById('statistiques')!,
});
