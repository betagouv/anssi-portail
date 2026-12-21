import { hydrate } from 'svelte';

import Page from '../pages-statiques/Cgu.svelte';

hydrate(Page, { target: document.getElementById('cgu')! });
