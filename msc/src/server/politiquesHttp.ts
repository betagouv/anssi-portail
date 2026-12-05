import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { exigeAuthentification } from '#server/http/gardes';
import { match } from '$app/paths';

const appartientAuGroupe = (id: string | null | undefined, groupe: 'connecte' | 'authentifie') =>
  id?.split('/').includes(`(${groupe})`);

const destinationDeConnexionAutorisée = async (url: URL) => {
  const destinations = url.searchParams.getAll('urlRedirection');
  if (destinations.length !== 1) return destinations.length === 0;
  const destination = URL.parse(destinations[0], url.origin);
  return destination?.origin === url.origin && appartientAuGroupe((await match(destination))?.id, 'connecte');
};

export const vérifieAccès: Handle = ({ event, resolve }) => {
  const { locals, route, url } = event;
  if (appartientAuGroupe(route.id, 'connecte') && !locals.sessionAuthentifiée()) {
    redirect(302, '/connexion?urlRedirection=' + encodeURIComponent(url.pathname + url.search));
  }
  if (appartientAuGroupe(route.id, 'authentifie')) {
    const refus = exigeAuthentification(locals);
    if (refus) return refus;
  }
  return resolve(event);
};

export const prépareNavigation: Handle = async ({ event, resolve }) => {
  const { route, locals, url, params } = event;
  if (route.id === '/connexion') {
    if (!(await destinationDeConnexionAutorisée(url))) redirect(302, '/connexion');
    locals.prépareConnexion();
  } else if (appartientAuGroupe(route.id, 'connecte')) {
    const refus = await locals.consulteParcours(url, params.id);
    if (refus) return refus;
  }
  return resolve(event);
};
