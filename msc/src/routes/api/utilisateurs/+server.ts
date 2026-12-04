import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, request, url }) => locals.comptes.créeCompte(request, url.searchParams);
