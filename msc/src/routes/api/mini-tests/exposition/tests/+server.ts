import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  return locals.miniTests.soumetTestExposition(request);
};
