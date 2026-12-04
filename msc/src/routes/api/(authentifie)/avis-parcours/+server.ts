import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, url, request }) =>
  locals.parcours.avisParcours(request, url.searchParams.get('pageSource') ?? undefined);
