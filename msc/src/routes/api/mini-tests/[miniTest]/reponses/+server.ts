import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  return locals.miniTests.soumetRéponse(request, params.miniTest);
};
