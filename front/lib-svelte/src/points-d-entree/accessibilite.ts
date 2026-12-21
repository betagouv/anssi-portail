import { hydrate } from 'svelte';

import Page from '../pages-statiques/Accessibilite.svelte';

hydrate(Page, { target: document.getElementById('accessibilite')! });
