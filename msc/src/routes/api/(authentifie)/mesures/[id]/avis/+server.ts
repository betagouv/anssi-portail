import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params, request }) => locals.parcours.avisMesure(request, params.id);
