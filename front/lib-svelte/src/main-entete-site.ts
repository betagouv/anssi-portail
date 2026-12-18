import { hydrate } from 'svelte';

import EnteteSite from '@ui/EnteteSite.svelte';

const cible = document.getElementById('entete-site')!;

hydrate(EnteteSite, {
  target: cible,
  props: { sansNavigation: cible.hasAttribute('data-sans-navigation') },
});
