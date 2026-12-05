import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaPostSimulateurNis2 } from './schema.server';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaPostSimulateurNis2);
  if ('erreur' in validation) return validation.erreur;
  await locals.nis2.simulation(validation.données);
  return new Response('Created', { status: 201 });
};
