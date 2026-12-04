import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params }) => locals.maturité.résultatsSession(params.code);
