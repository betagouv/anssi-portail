import { hydrate } from 'svelte';

import Page from '../pages-statiques/Confidentialite.svelte';

hydrate(Page, { target: document.getElementById('confidentialite')! });
