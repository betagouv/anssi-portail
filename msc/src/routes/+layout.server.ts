import { load as lireYaml } from 'js-yaml';

import descriptions from '../../../front/_data/meta-description.yml?raw';
import pages from '../../pages.json';
import type { LayoutServerLoad } from './$types';

const descriptionsMSC = lireYaml(descriptions) as Record<string, string>;
const métadonnées = Object.fromEntries(
  Object.entries(pages).map(([nom, page]) => [
    nom,
    {
      titre: 'titre' in page ? page.titre : undefined,
      titreHtml: 'titreHtml' in page ? page.titreHtml : undefined,
      image: 'image' in page ? page.image : undefined,
      noindex: 'noindex' in page ? page.noindex : undefined,
      sansCadre: 'sansCadre' in page && page.sansCadre,
      sansMenu: 'sansMenu' in page && page.sansMenu,
      sansNavigation: 'sansNavigation' in page && page.sansNavigation,
      filAriane: 'filAriane' in page ? page.filAriane : undefined,
      description: descriptionsMSC['/' + nom + '/'] ?? descriptionsMSC['/' + nom] ?? '',
    },
  ])
);
export const load: LayoutServerLoad = async ({ depends, locals }) => {
  depends('msc:profil-navigation');
  return {
    profil: await locals.chargeProfilNavigation(),
    statutRendu: locals.statutRendu,
    observatoireActivé: locals.observatoireActivé,
    maintenance: locals.maintenance ?? null,
    métadonnéesParChemin: métadonnées,
    origine: process.env.URL_BASE_MSC ?? 'https://messervices.cyber.gouv.fr',
    delaiAvis: process.env.DELAI_AFFICHAGE_AVIS_UTILISATEUR,
    matomo: process.env.MATOMO_ID,
    tagManager: process.env.MATOMO_URL_TAG_MANAGER,
    verification: process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION,
    sentry: process.env.SENTRY_DSN,
    environnementSentry: process.env.SENTRY_ENVIRONNEMENT,
  };
};
