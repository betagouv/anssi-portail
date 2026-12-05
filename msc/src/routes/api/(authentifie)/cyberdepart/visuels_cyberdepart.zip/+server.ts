import { récompense } from '../recompense.server';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => récompense(locals, 'visuels', 'visuels_cyberdepart.zip');
