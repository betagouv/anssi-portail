import { hydrate } from 'svelte';

import { enregistreMétadonnéesConnexion } from '@connexion/metadonneesConnexion';

import type { DonnéesInitiales } from './contratRendu';
import { préparePage } from './pages';
import Racine from './Racine.svelte';

const initial = JSON.parse(document.getElementById('donnees-page')!.textContent!) as DonnéesInitiales;
const url = new URL(window.location.href);
await import('./sentry');
await import('./matomo');
const props = await préparePage(initial);
if (props.page.layout !== 'sans-menu') enregistreMétadonnéesConnexion(url);
hydrate(Racine, {
  target: document.getElementById('portail')!,
  props: { ...props, utilisateurConnecté: document.body.hasAttribute('data-utilisateur-connecte') },
  context: new Map([['location', url]]),
});
