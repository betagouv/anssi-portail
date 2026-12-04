import type { RequestHandler } from './$types';

export const GET: RequestHandler = () =>
  new Response(new TextEncoder().encode('49daa29a23ab75a58009dce5e2cda4bdd1912e47b07015b2980023f26d581e8b'), {
    headers: { 'Content-Type': 'application/octet-stream' },
  });
