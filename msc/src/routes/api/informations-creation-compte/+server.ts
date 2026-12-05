import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url }) => {
  const jetons = url.searchParams.getAll('token');
  const informations =
    jetons.length === 1 && jetons[0] ? await locals.comptes.informationsCréation(jetons[0]) : undefined;
  return informations ? Response.json(informations) : new Response('Unauthorized', { status: 401 });
};
