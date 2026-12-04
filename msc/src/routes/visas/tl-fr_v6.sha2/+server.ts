import type { RequestHandler } from './$types';

export const GET: RequestHandler = () =>
  new Response(new TextEncoder().encode('07578f8f158efcd070c67f47d198f54c94c79a268cbdde567287d7c9701bba16'), {
    headers: { 'Content-Type': 'application/octet-stream' },
  });
