import { exigeAuthentification } from '#server/http/gardes';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => {
  const refus = exigeAuthentification(locals);
  if (refus) return refus;
  return locals.maturité.résultats();
};
export const POST: RequestHandler = ({ locals, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  return locals.maturité.enregistreRésultat(request);
};
