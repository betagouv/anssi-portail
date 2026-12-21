import { hydrate } from 'svelte';

import Page from '../pages-statiques/PrestatairesLabellises.svelte';

hydrate(Page, { target: document.getElementById('prestataires-labellises')! });
