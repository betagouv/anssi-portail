import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) => {
  const résultat = await locals.maturité.résultatsSession(params.code);
  return résultat ? Response.json(résultat) : new Response('Not Found', { status: 404 });
};
