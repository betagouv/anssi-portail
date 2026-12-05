import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { corpsVide } from '#server/http/corpsVide';

import { guideIntrouvable, refus } from '../erreurs.server';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ locals, params, request }) => {
  if (!(await locals.documentsGuide.autorisé())) return refus();
  const validation = await valideLeCorpsJSON(request, corpsVide);
  if ('erreur' in validation) return validation.erreur;
  const résultat = await locals.documentsGuide.supprime(params.slug, params.nom);
  if (résultat === 'guide-introuvable') return guideIntrouvable(params.slug);
  if (résultat === 'document-introuvable')
    return Response.json({ erreur: `Le document "${params.nom}" n'existe pas` }, { status: 404 });
  return new Response(null, { status: 204 });
};
