import { schemaRessourceAvisParcours } from '#server/application/parcours/avis';
import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, url, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceAvisParcours);
  if ('erreur' in validation) return validation.erreur;
  const résultat = await locals.parcours.avisParcours(
    validation.données,
    url.searchParams.get('pageSource') ?? undefined
  );
  return résultat === 'enregistré'
    ? new Response('Created', { status: 201 })
    : new Response('Internal Server Error', { status: 500 });
};
