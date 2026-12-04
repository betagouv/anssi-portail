import { ressourceJson } from '#server/ressourceJson';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => ressourceJson(await locals.chargeKitRelais());
