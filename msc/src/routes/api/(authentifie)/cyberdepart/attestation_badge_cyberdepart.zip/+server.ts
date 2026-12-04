import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => locals.parcours.récompenses('attestation');
