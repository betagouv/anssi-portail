import { hydrate } from 'svelte';

import Page from '../pages-statiques/Securite.svelte';

hydrate(Page, { target: document.getElementById('securite')! });
