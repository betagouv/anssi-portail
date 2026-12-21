import { hydrate } from 'svelte';

import AbonnementInfolettre from '@abonnement-infolettre/AbonnementInfolettre.svelte';

hydrate(AbonnementInfolettre, {
  target: document.getElementById('abonnement-infolettre')!,
});
