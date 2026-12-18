import { hydrate } from 'svelte';

import Page from '@ui/PiedDePage.svelte';

hydrate(Page, { target: document.getElementById('pied-de-page')! });
