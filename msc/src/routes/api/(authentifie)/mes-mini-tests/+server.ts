import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const résultats = await locals.miniTests.chargeRésultats();
  return résultats ? Response.json(résultats) : new Response('Internal Server Error', { status: 500 });
};
