import { hydrate } from 'svelte';

import Page from '@accueil/Accueil.svelte';

hydrate(Page, { target: document.getElementById('accueil')! });
