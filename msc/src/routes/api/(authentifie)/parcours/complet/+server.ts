import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  const modules = await locals.parcours.chargeParcoursComplet();
  return modules ? Response.json({ modules }) : new Response('Internal Server Error', { status: 500 });
};
