import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params, request }) =>
  locals.chargeDocumentPublic(request, params.slug, 'RESSOURCES_CYBER');
