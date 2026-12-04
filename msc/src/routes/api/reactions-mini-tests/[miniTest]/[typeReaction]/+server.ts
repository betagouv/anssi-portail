import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, params }) => locals.miniTests.ajusteRéaction(params, 'ajoute');
export const DELETE: RequestHandler = ({ locals, params }) => locals.miniTests.ajusteRéaction(params, 'retire');
