import { parametresRepetes } from '#server/http/parametresRepetes';
import { réponseJson, réponseTexte } from '#server/http/reponsesHttp';
import { flattenError } from 'zod';

import type { RequestHandler } from './$types';
import { schemaFiltres } from './filtres.server';

export const GET: RequestHandler = async ({ locals, url }) => {
  if (!locals.observatoireActivé) return réponseTexte('Not Found', { status: 404 });

  const filtres = schemaFiltres.safeParse(parametresRepetes(url.searchParams));
  if (!filtres.success) return réponseJson(flattenError(filtres.error), { status: 400 });
  return réponseJson(await locals.chargeObservatoire(filtres.data));
};
