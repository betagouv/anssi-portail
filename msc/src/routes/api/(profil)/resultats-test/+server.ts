import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => locals.maturité.résultats();
export const POST: RequestHandler = ({ locals, request }) => locals.maturité.enregistreRésultat(request);
