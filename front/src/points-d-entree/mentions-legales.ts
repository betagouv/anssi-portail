import { hydrate } from 'svelte';

import Page from '../pages-statiques/MentionsLegales.svelte';

hydrate(Page, { target: document.getElementById('mentions-legales')! });
