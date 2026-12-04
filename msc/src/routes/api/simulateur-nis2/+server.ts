import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ locals, request }) => locals.nis2.simulation(request);
