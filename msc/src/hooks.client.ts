import { captureException } from '@sentry/browser';
import type { HandleClientError } from '@sveltejs/kit/hooks';

import '$lib/main-composants-ui';

export const init = async () => {
  // Les web components DSFR ajoutent target="_self". SvelteKit laisse alors le navigateur recharger le document.
  window.addEventListener(
    'click',
    (événement) => {
      const lien = événement.composedPath().find((élément) => élément instanceof HTMLAnchorElement);
      if (lien?.target === '_self' && lien.origin === window.location.origin) lien.removeAttribute('target');
    },
    { capture: true }
  );
  if (document.getElementById('script-sentry')?.dataset.dsn) await import('$lib/main-sentry');
};
export const handleError: HandleClientError = ({ error, kind }) => {
  if (kind === 'unknown' || (kind === 'framework' && error.status >= 500)) captureException(error);
};
