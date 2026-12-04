import { réponseJson, réponseTexte } from '#server/reponsesHttp';

import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  if (!locals.observatoireActivé) return réponseTexte('Not Found', { status: 404 });

  const paramètres = Object.fromEntries(
    [...new Set(url.searchParams.keys())].map((clé) => {
      const valeurs = url.searchParams.getAll(clé);
      return [clé, valeurs.length === 1 ? valeurs[0] : valeurs];
    })
  );
  const résultat = await locals.chargeObservatoire(paramètres);
  return 'erreurs' in résultat ? réponseJson(résultat.erreurs, { status: 400 }) : réponseJson(résultat.données);
};
