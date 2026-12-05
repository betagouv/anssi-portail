import { schemaRessourceResultatsDeTest } from '#server/application/mini-tests/resultatMaturite';
import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { exigeAuthentification } from '#server/http/gardes';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const refus = exigeAuthentification(locals);
  if (refus) return refus;
  const résultats = await locals.maturité.résultats();
  return résultats ? Response.json(résultats) : new Response('Internal Server Error', { status: 500 });
};
export const POST: RequestHandler = async ({ locals, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  const validation = await valideLeCorpsJSON(request, schemaRessourceResultatsDeTest);
  if ('erreur' in validation) return validation.erreur;
  return Response.json(await locals.maturité.enregistreRésultat(validation.données), { status: 201 });
};
