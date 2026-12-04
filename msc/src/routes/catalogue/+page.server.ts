import { itemsCyber } from '$lib/fiches/registre';
import type { ItemCyber, RepartitionParBesoin } from '$msc/catalogue/Catalogue.types';
import type { Guide } from '$msc/catalogue/Guide.types';
import { load as lireYaml } from 'js-yaml';

import catégories from '../../../../front/_data/catalogue.yml?raw';
import type { PageServerLoad } from './$types';

const repartition = lireYaml(catégories) as RepartitionParBesoin;

export const load: PageServerLoad = async ({ locals }) => ({
  afficheEncartParcours: !(await locals.chargeProfilNavigation())?.parcoursSecurisation.parcoursActuel,
  itemsCyber: itemsCyber as ItemCyber[],
  repartition,
  guides: (await locals.chargeGuidesCatalogue()) as Guide[],
});
