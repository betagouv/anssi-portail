import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { corpsVide } from '#server/http/corpsVide';

import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals, request }) => {
  const validation = await valideLeCorpsJSON(request, corpsVide);
  if ('erreur' in validation) return validation.erreur;
  return Response.json(await locals.maturité.créeSession(), { status: 201 });
};
