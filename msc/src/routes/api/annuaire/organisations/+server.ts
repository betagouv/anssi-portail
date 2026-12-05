import { parametresRepetes } from '#server/http/parametresRepetes';
import { réponseJson, réponseTexte } from '#server/http/reponsesHttp';

import type { RequestHandler } from './$types';
import { schemaRessourceAnnuaireOrganisations } from './schema.server';

export const GET: RequestHandler = async ({ locals, url }) => {
  const résultat = schemaRessourceAnnuaireOrganisations.safeParse(parametresRepetes(url.searchParams));

  const headers = { 'Access-Control-Allow-Origin': '*' };
  if (!résultat.success) return réponseTexte('Bad Request', { status: 400, headers });
  const { recherche: terme, departement } = résultat.data;
  return réponseJson({ suggestions: await locals.annuaire.chercheOrganisations(terme, departement) }, { headers });
};
