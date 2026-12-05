import { load as lireYaml } from 'js-yaml';

import type { RepartitionParBesoin } from '$lib/catalogue/Catalogue.types';
import catégories from '$lib/donnees/catalogue.yml?raw';

import type { PageServerLoad } from './$types';

const repartition = lireYaml(catégories) as RepartitionParBesoin;

export const load: PageServerLoad = async ({ depends, locals }) => {
  depends('msc:resultats-maturite');
  const réalisationMiniTests = await locals.miniTests.chargeRésultats().catch((erreur: unknown) => {
    locals.rapporteur.erreur(erreur, 'Chargement des mini-tests du compte');
    return undefined;
  });
  const niveau = réalisationMiniTests?.maturité.niveau;
  let pourcentageNiveau: number | undefined;
  if (niveau) {
    try {
      const { testsMaturite } = await locals.chargeStatistiques();
      if (testsMaturite.total > 0)
        pourcentageNiveau = Math.round((100 * testsMaturite.parNiveau[niveau]) / testsMaturite.total);
    } catch (erreur) {
      locals.rapporteur.erreur(erreur, 'Chargement du pourcentage du niveau de maturité');
    }
  }
  return { repartition, réalisationMiniTests, pourcentageNiveau };
};
