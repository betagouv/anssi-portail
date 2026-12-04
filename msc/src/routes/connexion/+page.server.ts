import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({
  destination: url.searchParams.get('urlRedirection'),
});
