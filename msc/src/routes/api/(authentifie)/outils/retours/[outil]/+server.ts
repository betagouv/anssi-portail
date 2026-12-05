import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { schemaRetourUtilisateur } from '#server/http/schemaRetourUtilisateur';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request, params }) => {
  const validation = await valideLeCorpsJSON(request, schemaRetourUtilisateur);
  if ('erreur' in validation) return validation.erreur;
  const { retour, commentaire } = validation.données;
  return (await locals.outils.enregistreRetour(params.outil, retour, commentaire))
    ? new Response('Created', { status: 201 })
    : new Response('Not Found', { status: 404 });
};
