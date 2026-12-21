import { hydrate } from 'svelte';

import Page from '@connexion/Connexion.svelte';

hydrate(Page, {
  target: document.getElementById('connexion')!,
  context: new Map([['location', new URL(window.location.href)]]),
});
