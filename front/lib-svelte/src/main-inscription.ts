import { hydrate } from 'svelte';

import Page from '@connexion/Inscription.svelte';

hydrate(Page, { target: document.getElementById('inscription')! });
