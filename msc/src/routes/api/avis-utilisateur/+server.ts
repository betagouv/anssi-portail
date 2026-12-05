import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaRessourceAvisUtilisateur } from './schema.server';

export const POST: RequestHandler = async ({ locals, request, url }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceAvisUtilisateur);
  if ('erreur' in validation) return validation.erreur;
  await locals.publications.avisUtilisateur({
    ...validation.données,
    pageSource: url.searchParams.get('pageSource') ?? undefined,
  });
  return new Response('Created', { status: 201 });
};
