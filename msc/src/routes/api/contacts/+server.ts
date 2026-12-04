import { réponseJson } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => réponseJson(await locals.contenus.chargeContacts());
