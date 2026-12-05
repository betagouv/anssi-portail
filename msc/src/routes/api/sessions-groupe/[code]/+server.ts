import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) =>
  (await locals.maturité.vérifieSession(params.code)) ? new Response('OK') : new Response('Not Found', { status: 404 });
