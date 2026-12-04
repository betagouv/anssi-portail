import type { RequestHandler } from './$types';

export const PUT: RequestHandler = ({ locals, params, request }) => locals.parcours.prendEnCompte(request, params.id);
