import { récompense } from '../recompense.server';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) =>
  récompense(locals, 'attestation', 'attestation_badge_cyberdepart.zip');
