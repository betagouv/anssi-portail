import { réponseJson, réponseTexte } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  const guides = await locals.contenus.guidesPubliés(url.searchParams.getAll('mode'));
  return guides ? réponseJson(guides) : réponseTexte('Bad Request', { status: 400 });
};
