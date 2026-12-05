import { schemaRessourceUtilisateurs } from '#server/application/comptes/creationCompte';
import { valideLeCorpsJSON } from '#server/http/corpsJson';

import type { RequestHandler } from './$types';
import { suiviDe } from './suivi.server';

export const POST: RequestHandler = async ({ locals, request, url }) => {
  const validation = await valideLeCorpsJSON(request, schemaRessourceUtilisateurs);
  if ('erreur' in validation) return validation.erreur;
  const résultat = await locals.comptes.créeCompte(validation.données, suiviDe(url.searchParams));
  switch (résultat) {
    case 'créé':
      return new Response('Created', { status: 201 });
    case 'déjà-existant':
      return new Response(null, { status: 204 });
    case 'jeton-invalide':
      return Response.json({ erreur: 'Le token est invalide' }, { status: 400 });
    case 'échec':
      return new Response('Internal Server Error', { status: 500 });
  }
};
