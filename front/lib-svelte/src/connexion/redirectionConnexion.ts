import { stockageDeSession } from '@utils/stockageDeSession';

export const paramètresRedirection = (urlRedirection: string | null) =>
  urlRedirection ? '?' + new URLSearchParams({ urlRedirection }) : '';

export const lienConnexionOIDC = (destination: string | null = null) =>
  '/oidc/connexion' + paramètresRedirection(destination);

export const destinationAvecSuivi = (destination: string, origine: string) => {
  const url = URL.parse(destination, origine);
  if (!url || url.origin !== origine) return null;

  const source = url.searchParams.get('pageSource');
  const pageSource = stockageDeSession.getItem('pageSource');
  if (source) stockageDeSession.setItem('pageSource', source);
  else if (pageSource) url.searchParams.set('pageSource', pageSource);

  const campagne = stockageDeSession.getItem('campagne');
  if (campagne) url.searchParams.set('campagne', campagne);
  return url.pathname + url.search + url.hash;
};
