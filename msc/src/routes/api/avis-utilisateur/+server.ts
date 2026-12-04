import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, request, url }) =>
  locals.publications.avisUtilisateur(request, url.searchParams.get('pageSource') ?? undefined);
