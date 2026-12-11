import { schemaPostTestExposition } from '#server/application/mini-tests/testExposition';
import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  const validation = await valideLeCorpsJSON(request, schemaPostTestExposition);
  if ('erreur' in validation) return validation.erreur;
  await locals.miniTests.soumetTestExposition(validation.données);
  return new Response('Created', { status: 201 });
};
