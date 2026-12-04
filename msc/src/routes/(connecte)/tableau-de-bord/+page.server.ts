import type { RepartitionParBesoin } from '$msc/catalogue/Catalogue.types';
import { load as lireYaml } from 'js-yaml';

import catégories from '../../../../../front/_data/catalogue.yml?raw';

const repartition = lireYaml(catégories) as RepartitionParBesoin;

export const load = () => ({ repartition });
