import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params }) => locals.documentsGuide.liste(params.slug);
export const POST: RequestHandler = ({ locals, params, request }) => locals.documentsGuide.ajoute(request, params.slug);
