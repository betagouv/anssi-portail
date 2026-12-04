import { réponseJson, réponseTexte } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  const résultat = await locals.annuaire.chercheOrganisations(url);
  const headers = { 'Access-Control-Allow-Origin': '*' };
  return résultat ? réponseJson(résultat, { headers }) : réponseTexte('Bad Request', { status: 400, headers });
};
