import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schémaCorpsRessourceÉvènements } from './schema.server';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schémaCorpsRessourceÉvènements);
  if ('erreur' in validation) return validation.erreur;
  return (await locals.campagneTéléchargée(validation.données.avecLogo))
    ? new Response('Created', { status: 201 })
    : new Response('Internal Server Error', { status: 500 });
};
