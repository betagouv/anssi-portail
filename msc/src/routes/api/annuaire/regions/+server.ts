import { réponseJson } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) =>
  réponseJson(locals.annuaire.régions, { headers: { 'Access-Control-Allow-Origin': '*' } });
