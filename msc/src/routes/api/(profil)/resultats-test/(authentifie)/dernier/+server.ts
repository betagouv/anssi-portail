import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const résultat = await locals.maturité.dernierRésultat();
  return résultat ? Response.json(résultat) : new Response('Not Found', { status: 404 });
};
