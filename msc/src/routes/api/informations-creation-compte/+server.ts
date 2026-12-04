import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, url }) =>
  locals.comptes.informationsCréation(url.searchParams.getAll('token'));
