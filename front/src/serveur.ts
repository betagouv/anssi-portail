import { render } from 'svelte/server';

import { construisMétadonnéesSeo } from '@seo/metadonneesSeo';

import type { RenduSvelte } from './contratRendu';
import { préparePage } from './pages';
import Racine from './Racine.svelte';
import { ressources, sourceClient } from './ressources';

export { pages } from './pages';

export const rendPage: RenduSvelte['rendPage'] = async (
  { location, nonce, origineVite, utilisateurConnecté = false },
  état
) => {
  const props = await préparePage(état);
  const seo = construisMétadonnéesSeo(props.page, location);
  const context = new Map<string, unknown>([
    ['location', location],
    ['seo', seo],
  ]);
  const initial = JSON.stringify(état).replaceAll('<', '\\u003c');
  const { body, head } = render(Racine, { props: { ...props, utilisateurConnecté }, context });
  const source = sourceClient(origineVite);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
 <meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="viewport" content="width=device-width, initial-scale=1">
 <meta property="csp-nonce" content="${nonce}">
 ${ressources(nonce)}${head.replaceAll('<style ', `<style nonce="${nonce}" `)}
 </head><body id="top" data-themeable="true"${utilisateurConnecté ? ' data-utilisateur-connecte' : ''}>
 <div id="portail">${body}</div>
 <script type="application/json" id="donnees-page" nonce="${nonce}">${initial}</script><script type="module" crossorigin nonce="${nonce}" src="${source}"></script>
 </body></html>`;
};
