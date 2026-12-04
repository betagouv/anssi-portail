import { load as lireYaml } from 'js-yaml';

import type { RepartitionParBesoin } from '$lib/catalogue/Catalogue.types';
import catégories from '$lib/donnees/catalogue.yml?raw';

const repartition = lireYaml(catégories) as RepartitionParBesoin;

export const load = () => ({ repartition });
