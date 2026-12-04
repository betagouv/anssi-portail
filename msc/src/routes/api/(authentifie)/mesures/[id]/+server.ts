import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, params }) => locals.parcours.mesure(params.id);
