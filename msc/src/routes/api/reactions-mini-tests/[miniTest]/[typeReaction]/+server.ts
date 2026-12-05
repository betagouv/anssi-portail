import { schemaParametresRessourceReactionMiniTest } from '#server/application/mini-tests/reaction';

import type { RequestHandler } from './$types';

const ajuste =
  (action: 'ajoute' | 'retire'): RequestHandler =>
  async ({ locals, params }) => {
    const validation = schemaParametresRessourceReactionMiniTest.safeParse(params);
    if (!validation.success || !(await locals.miniTests.ajusteRéaction(validation.data, action)))
      return new Response('Not Found', { status: 404 });
    return action === 'ajoute' ? new Response('Created', { status: 201 }) : new Response('OK');
  };
export const POST = ajuste('ajoute');
export const DELETE = ajuste('retire');
