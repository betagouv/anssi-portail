import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { exigeAuthentification } from '#server/http/gardes';

const appartientAuGroupe = (id: string | null | undefined, groupe: 'connecte' | 'authentifie') =>
  id?.split('/').includes(`(${groupe})`);

export const vérifieAccès: Handle = async ({ event, resolve }) => {
  const { locals, route, url } = event;
  if (appartientAuGroupe(route.id, 'connecte') && !locals.sessionAuthentifiée) {
    redirect(302, '/connexion?urlRedirection=' + encodeURIComponent(url.pathname + url.search));
  }
  const lecture = event.request.method === 'GET' || event.request.method === 'HEAD';
  const requiertConnexion =
    appartientAuGroupe(route.id, 'authentifie') || (lecture && route.id === '/api/(profil)/resultats-test');
  if (requiertConnexion) {
    const refus = exigeAuthentification(locals);
    if (refus) return refus;
  }
  if (
    route.id?.includes('/(profil)/') ||
    (requiertConnexion && url.pathname !== '/api/mesures.csv' && !url.pathname.startsWith('/api/outils/retours/'))
  ) {
    const refus = await locals.chargeUtilisateurAPI();
    if (refus) return refus;
  }
  return resolve(event);
};

export const prépareNavigation: Handle = async ({ event, resolve }) => {
  const { route, locals, url, params } = event;
  if (route.id === '/connexion') {
    const refus = locals.prépareConnexion(url.searchParams.getAll('urlRedirection'));
    if (refus) return refus;
  } else if (appartientAuGroupe(route.id, 'connecte')) {
    const refus = await locals.consulteParcours(url, params.id);
    if (refus) return refus;
  }
  return resolve(event);
};
