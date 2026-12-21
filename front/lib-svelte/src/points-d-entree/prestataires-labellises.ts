import { hydrate } from 'svelte';

import Page from '../pages-statiques/prestataires-labellises/PrestatairesLabellises.svelte';

hydrate(Page, { target: document.getElementById('prestataires-labellises')! });
