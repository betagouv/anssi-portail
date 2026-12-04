import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params }) => locals.outils.télécharge(params.outil);
