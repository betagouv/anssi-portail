import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, url }) => locals.nis2.exigences(url.searchParams, 'json');
