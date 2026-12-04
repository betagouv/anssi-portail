import { chargeFiche } from '$lib/fiches/chargeFiche';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => chargeFiche('ressources', params.slug);
