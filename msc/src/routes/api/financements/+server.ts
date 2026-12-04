import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  try {
    return Response.json(await locals.listeFinancements());
  } catch {
    return new Response('Internal Server Error', { status: 500 });
  }
};
