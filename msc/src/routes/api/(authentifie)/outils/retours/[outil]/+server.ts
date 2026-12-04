import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params, request }) =>
  locals.outils.enregistreRetour(request, params.outil);
