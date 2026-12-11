import type { RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';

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

const prévolCors = ({ request, url }: RequestEvent) => {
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

const ajouteCors = ({ request, url }: RequestEvent, réponse: Response) => {
  const lecture = request.method === 'GET' || request.method === 'HEAD';
  if (
    (lecture && lecturesCors.has(url.pathname)) ||
    (request.method === 'POST' && publicationsCors.has(url.pathname))
  ) {
    réponse.headers.set('Access-Control-Allow-Origin', '*');
  }
  return réponse;
};

export const gèreCors: Handle = async ({ event, resolve }) =>
  prévolCors(event) ?? ajouteCors(event, await resolve(event));
