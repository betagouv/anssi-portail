import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  const code = url.searchParams.get('code');
  return { code, résultats: code ? await locals.maturité.résultatsSession(code) : undefined };
};
