import { parametresRepetes } from '#server/http/parametresRepetes';
import { réponseJson, réponseTexte } from '#server/http/reponsesHttp';

import type { RequestHandler } from './$types';
import { schemaRessourceGuides } from './schema.server';

export const GET: RequestHandler = async ({ locals, url }) => {
  const validation = schemaRessourceGuides.safeParse(parametresRepetes(url.searchParams));
  if (!validation.success) return réponseTexte('Bad Request', { status: 400 });
  return réponseJson(await locals.contenus.guidesPubliés(validation.data.mode));
};
