import { réponseJson } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  return réponseJson(await locals.chargeProfil());
};
