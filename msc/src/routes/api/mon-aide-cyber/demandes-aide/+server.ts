import { schemaRessourceDemandesAide } from '#server/application/mon-aide-cyber/demandeAide';
import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceDemandesAide);
  if ('erreur' in validation) return validation.erreur;
  try {
    await locals.créeDemandeAide(validation.données);
    return new Response('Created', { status: 201 });
  } catch (erreur) {
    return Response.json({ erreur: (erreur as Error).message }, { status: 400 });
  }
};
