import { error } from '@sveltejs/kit';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const kit = await locals.chargeKitRelais();
  if (!kit) error(404);
  return { kit, seo: { titre: kit.titre + ' | MesServicesCyber', nom: kit.titre, description: kit.description } };
};
