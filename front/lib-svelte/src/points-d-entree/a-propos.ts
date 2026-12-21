import { hydrate } from 'svelte';

import Page from '../pages-statiques/APropos.svelte';

hydrate(Page, { target: document.getElementById('a-propos')! });
