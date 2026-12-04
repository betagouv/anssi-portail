import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ locals }) => locals.miniTests.questionsVraiFaux();
