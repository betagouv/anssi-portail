import { valideLeCorpsJSON } from '#server/http/corpsJson';
import { corpsVide } from '#server/http/corpsVide';

import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async ({ locals, params, request }) => {
  const validation = await valideLeCorpsJSON(request, corpsVide);
  if ('erreur' in validation) return validation.erreur;
  switch (await locals.maturité.revendiqueRésultat(params.id)) {
    case 'introuvable':
      return new Response('Not Found', { status: 404 });
    case 'interdit':
      return new Response('Forbidden', { status: 403 });
    case 'indisponible':
      return new Response('Internal Server Error', { status: 500 });
    case 'revendiqué':
      return new Response('OK');
  }
};
