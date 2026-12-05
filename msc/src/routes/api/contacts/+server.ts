import { réponseJson } from '#server/http/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => réponseJson(await locals.contenus.chargeContacts());
