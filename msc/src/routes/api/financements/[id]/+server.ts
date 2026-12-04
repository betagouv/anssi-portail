import { ressourceJson } from '#server/ressourceJson';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, params }) =>
  ressourceJson((await locals.contenus.financement(params.id))?.financementInitial);
