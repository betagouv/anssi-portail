import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaRessourceRetoursExperience } from './schema.server';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceRetoursExperience);
  if ('erreur' in validation) return validation.erreur;
  await locals.publications.retourExpérience(validation.données);
  return new Response('Created', { status: 201 });
};
