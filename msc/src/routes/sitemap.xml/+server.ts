import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) =>
  new Response(await locals.chargeSitemap(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
