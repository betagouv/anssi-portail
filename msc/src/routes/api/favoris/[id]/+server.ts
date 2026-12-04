import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = ({ locals, params }) => locals.favoris.retire(params.id);
