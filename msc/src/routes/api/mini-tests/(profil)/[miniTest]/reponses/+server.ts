import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params, request }) =>
  locals.miniTests.soumetRéponse(request, params.miniTest);
