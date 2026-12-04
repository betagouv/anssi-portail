import type { RequestHandler } from './$types';

export const PUT: RequestHandler = ({ locals, params, request }) =>
  locals.maturité.revendiqueRésultat(request, params.id);
