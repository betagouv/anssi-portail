import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaRessourceAvisMesure } from './schema.server';

export const POST: RequestHandler = async ({ locals, params, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceAvisMesure);
  if ('erreur' in validation) return validation.erreur;
  const résultat = await locals.parcours.avisMesure(
    params.id,
    validation.données.retour,
    validation.données.commentaire
  );
  if (résultat === 'mesure-introuvable') return new Response('Not Found', { status: 404 });
  if (résultat === 'indisponible') return new Response('Internal Server Error', { status: 500 });
  return new Response(null, { status: 201 });
};
