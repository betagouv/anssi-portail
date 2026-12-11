import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { corpsVide } from '#server/http/corpsVide';

import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ locals, params, request }) => {
  const validation = await valideLeCorpsJSON(request, corpsVide);
  if ('erreur' in validation) return validation.erreur;
  const résultat = await locals.parcours.prendEnCompte(params.id);
  if (résultat === 'mesure-introuvable') return new Response('Not Found', { status: 404 });
  if (résultat === 'indisponible') return new Response('Internal Server Error', { status: 500 });
  return Response.json(résultat, { status: 201 });
};
