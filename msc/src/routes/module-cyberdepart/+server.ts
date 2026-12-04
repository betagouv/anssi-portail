import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => new Response(null, { status: 303, headers: { Location: '/modules/1' } });
