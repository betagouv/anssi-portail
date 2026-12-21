import { hydrate } from 'svelte';

import Page from '@connexion/Inscription.svelte';

hydrate(Page, {
  target: document.getElementById('inscription')!,
  context: new Map([['location', new URL(window.location.href)]]),
});
