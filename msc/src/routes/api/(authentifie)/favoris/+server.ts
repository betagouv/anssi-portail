import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const liste = await locals.favoris.liste();
  return liste ? Response.json(liste.ids) : new Response('Internal Server Error', { status: 500 });
};
export const POST: RequestHandler = ({ locals, request }) => locals.favoris.ajoute(request);
