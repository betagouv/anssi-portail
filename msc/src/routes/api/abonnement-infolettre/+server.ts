import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaAbonnementInfolettre } from './schema.server';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaAbonnementInfolettre);
  if ('erreur' in validation) return validation.erreur;
  await locals.publications.abonnementInfolettre(validation.données.email);
  return new Response('Created', { status: 201 });
};
