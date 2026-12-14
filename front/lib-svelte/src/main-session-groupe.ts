import { hydrate } from 'svelte';

import SessionGroupe from '@mini-tests/maturite-cyber/session-groupe/SessionGroupe.svelte';

hydrate(SessionGroupe, {
  target: document.getElementById('session-groupe')!,
});
