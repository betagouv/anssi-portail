import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  try {
    return Response.json(await locals.listeFinancements());
  } catch {
    return new Response('Internal Server Error', { status: 500 });
  }
};
