import { chargeFiche } from '$lib/fiches/chargeFiche.server';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params, locals }) => chargeFiche('services', params.slug, locals);
