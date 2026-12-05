import { redirect, type RequestEvent } from '@sveltejs/kit';
import { réponseTexte } from '#server/http/reponsesHttp';
import { match } from '$app/paths';

const méthodesCorsParDéfaut = 'GET,HEAD,PUT,PATCH,POST,DELETE';
const publicationsCors = new Map([
  ['/api/mini-tests/vrai-faux/reponses', méthodesCorsParDéfaut],
  ['/api/mini-tests/reflexes-cyber/reponses', 'POST'],
  ['/api/mini-tests/hameconnage/reponses', méthodesCorsParDéfaut],
  ['/api/mini-tests/exposition/tests', méthodesCorsParDéfaut],
  ['/api/resultats-test', méthodesCorsParDéfaut],
  ['/api/mon-aide-cyber/demandes-aide', méthodesCorsParDéfaut],
]);
const lecturesCors = new Set(['/api/info-mini-tests', '/api/mini-tests/vrai-faux']);

export const prévolCors = ({ request, url }: RequestEvent) => {
  const méthodes = publicationsCors.get(url.pathname);
  if (!méthodes || request.method !== 'OPTIONS') return;
  const enTêtes = new Headers({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': méthodes,
    Vary: 'Access-Control-Request-Headers',
  });
  const demandés = request.headers.get('Access-Control-Request-Headers');
  if (demandés) enTêtes.set('Access-Control-Allow-Headers', demandés);
  return new Response(null, { status: 204, headers: enTêtes });
};

export const ajouteCors = ({ request, url }: RequestEvent, réponse: Response) => {
  const lecture = request.method === 'GET' || request.method === 'HEAD';
  if (
    (lecture && lecturesCors.has(url.pathname)) ||
    (request.method === 'POST' && publicationsCors.has(url.pathname))
  ) {
    réponse.headers.set('Access-Control-Allow-Origin', '*');
  }
  return réponse;
};

const estPageConnectée = (id?: string | null) => id?.startsWith('/(connecte)/') ?? false;

const destinationDeConnexionAutorisée = async (url: URL) => {
  const destinations = url.searchParams.getAll('urlRedirection');
  if (destinations.length !== 1) return destinations.length === 0;
  const destination = URL.parse(destinations[0], url.origin);
  return destination?.origin === url.origin && estPageConnectée((await match(destination))?.id);
};

export const vérifieAccès = async ({ locals, route, url, request, params }: RequestEvent) => {
  const chemin = route.id;
  if (chemin === '/connexion') {
    if (!(await destinationDeConnexionAutorisée(url))) {
      return new Response(null, { status: 302, headers: { Location: '/connexion' } });
    }
    return locals.prépareConnexion();
  }
  if (estPageConnectée(chemin)) {
    if (!locals.sessionAuthentifiée)
      redirect(302, '/connexion?urlRedirection=' + encodeURIComponent(url.pathname + url.search));
    return locals.consulteParcours(url, params.id);
  }

  const lecture = request.method === 'GET' || request.method === 'HEAD';
  const requiertConnexion =
    chemin?.includes('/(authentifie)/') || (lecture && url.pathname === '/api/resultats-test' && chemin);
  if (requiertConnexion && !locals.sessionAuthentifiée) return réponseTexte('Unauthorized', { status: 401 });
  const chargeProfil =
    chemin?.includes('/(profil)/') ||
    (requiertConnexion && url.pathname !== '/api/mesures.csv' && !url.pathname.startsWith('/api/outils/retours/'));
  if (chargeProfil) return locals.chargeUtilisateurAPI();
};
