import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals, url }) => locals.maturité.répartition(url.searchParams);
