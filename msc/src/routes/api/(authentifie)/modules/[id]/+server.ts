import type { RequestHandler } from './$types';
import { schemaRessourceModule } from './parametres.server';

export const GET: RequestHandler = async ({ locals, params }) => {
  if (!schemaRessourceModule.safeParse({ idModule: params.id }).success)
    return new Response('Not Found', { status: 404 });
  const module = await locals.parcours.chargeModule(Number.parseInt(params.id));
  if (module === null) return new Response('Internal Server Error', { status: 500 });
  return module ? Response.json(module) : new Response('Not Found', { status: 404 });
};
