import { load as lireYaml } from 'js-yaml';

import type { ItemCyber, RepartitionParBesoin } from '$lib/catalogue/Catalogue.types';
import type { Guide } from '$lib/catalogue/Guide.types';
import catégories from '$lib/donnees/catalogue.yml?raw';
import { itemsCyber } from '$lib/fiches/registre';
import { chargeNombreOrganisationsAccompagnées } from '$lib/passerelles/statistiquesDePage.server';

import type { PageServerLoad } from './$types';

const repartition = lireYaml(catégories) as RepartitionParBesoin;

export const load: PageServerLoad = async ({ locals }) => ({
  afficheEncartParcours: !(await locals.chargeProfilNavigation())?.parcoursSecurisation.parcoursActuel,
  itemsCyber: itemsCyber as ItemCyber[],
  repartition,
  organisationsAccompagnées: await chargeNombreOrganisationsAccompagnées(locals),
  guides: ((await locals.contenus.guidesPubliés([])) ?? []) as Guide[],
  favoris: locals.sessionAuthentifiée() ? ((await locals.favoris.liste())?.ids ?? []) : [],
});
