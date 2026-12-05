import type { RequestHandler } from './$types';
import { schemaParametersRessourceFavori } from './schema.server';

export const DELETE: RequestHandler = async ({ locals, params }) => {
  if (!schemaParametersRessourceFavori.safeParse({ id: params.id }).success)
    return new Response('Not Found', { status: 404 });
  return (await locals.favoris.retire(params.id))
    ? new Response('OK')
    : new Response('Internal Server Error', { status: 500 });
};
