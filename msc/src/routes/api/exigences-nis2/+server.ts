import type { RequestHandler } from './$types';
import { exigences } from './exigences.server';

export const GET: RequestHandler = (event) => exigences(event, 'json');
