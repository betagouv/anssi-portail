import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
  questions: await locals.miniTests.questionsVraiFaux(),
});
