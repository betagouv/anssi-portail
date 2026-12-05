import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaRessourceFavoris } from './schema.server';

export const GET: RequestHandler = async ({ locals }) => {
  const liste = await locals.favoris.liste();
  return liste ? Response.json(liste.ids) : new Response('Internal Server Error', { status: 500 });
};
export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceFavoris);
  if ('erreur' in validation) return validation.erreur;
  return (await locals.favoris.ajoute(validation.données.idItemCyber))
    ? new Response('Created', { status: 201 })
    : new Response('Internal Server Error', { status: 500 });
};
