import { réponseJson, réponseTexte } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  if (!locals.observatoireActivé) return réponseTexte('Not Found', { status: 404 });

  const résultat = await locals.chargeObservatoire(url.searchParams);
  return 'erreurs' in résultat ? réponseJson(résultat.erreurs, { status: 400 }) : réponseJson(résultat.données);
};
