import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = ({ locals, params, request }) =>
  locals.documentsGuide.supprime(request, params.slug, params.nom);
