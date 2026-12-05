import { parametresRepetes } from '#server/http/parametresRepetes';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  const { secteur, region, tailleOrganisation } = parametresRepetes(url.searchParams);
  const résultats = await locals.maturité.répartition({
    secteur: typeof secteur === 'string' ? secteur : undefined,
    region: typeof region === 'string' ? region : undefined,
    tailleOrganisation: typeof tailleOrganisation === 'string' ? tailleOrganisation : undefined,
  });
  return résultats ? Response.json(résultats) : new Response(null, { status: 204 });
};
