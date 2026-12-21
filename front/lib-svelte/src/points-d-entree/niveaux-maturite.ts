import { hydrate } from 'svelte';

import NiveauxMaturite from '@niveaux-maturite/NiveauxMaturite.svelte';

hydrate(NiveauxMaturite, {
  target: document.getElementById('niveaux-maturite')!,
});
