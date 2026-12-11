import { schémaPostRéponsesHameçonnage } from '#server/application/mini-tests/reponseHameconnage';
import { schemaPostRéponsesRéflexesCyber } from '#server/application/mini-tests/reponseReflexesCyber';
import { schemaPostRéponsesVraiFaux } from '#server/application/mini-tests/reponseVraiFaux';
import { valideLeCorpsJSON } from '#server/http/corpsJson';
import type { ZodType } from 'zod';

import type { RequestHandler } from './$types';

async function soumet<T>(request: Request, schéma: ZodType<T>, enregistre: (données: T) => Promise<void>) {
  const validation = await valideLeCorpsJSON(request, schéma);
  if ('erreur' in validation) return validation.erreur;
  await enregistre(validation.données);
  return new Response('Created', { status: 201 });
}
export const POST: RequestHandler = ({ locals, params, request }) => {
  const refus = locals.vérifieSessionFacultative();
  if (refus) return refus;
  switch (params.miniTest) {
    case 'vrai-faux':
      return soumet(request, schemaPostRéponsesVraiFaux, locals.miniTests.soumetRéponseVraiFaux);
    case 'reflexes-cyber':
      return soumet(request, schemaPostRéponsesRéflexesCyber, locals.miniTests.soumetRéponseRéflexesCyber);
    case 'hameconnage':
      return soumet(request, schémaPostRéponsesHameçonnage, locals.miniTests.soumetRéponseHameçonnage);
    default:
      return new Response('Not Found', { status: 404 });
  }
};
