import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { schemaRessourceRetourArticle } from './schema.server';

export const POST: RequestHandler = async ({ locals, request, params }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceRetourArticle);
  if ('erreur' in validation) return validation.erreur;
  const { retour, commentaire } = validation.données;
  return (await locals.contenus.commenteArticle(params.slug, retour, commentaire))
    ? new Response(null, { status: 201 })
    : new Response('Not Found', { status: 404 });
};
