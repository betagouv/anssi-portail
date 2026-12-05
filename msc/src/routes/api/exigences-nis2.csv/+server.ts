import { exigences } from '../exigences-nis2/exigences.server';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (event) => exigences(event, 'csv');
