import { hydrate } from 'svelte';

import TestMaturite from '@mini-tests/maturite-cyber/questionnaire/TestMaturite.svelte';

hydrate(TestMaturite, {
  target: document.getElementById('test-maturite')!,
});
