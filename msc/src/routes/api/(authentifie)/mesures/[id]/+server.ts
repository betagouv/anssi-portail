import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
  const mesure = await locals.parcours.chargeMesure(params.id);
  return mesure ? Response.json(mesure) : new Response('Not Found', { status: 404 });
};
