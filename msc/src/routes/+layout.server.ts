import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ depends, locals }) => {
  depends('msc:profil-navigation');
  return {
    profil: await locals.chargeProfilNavigation(),
    statutRendu: locals.statutRendu,
    observatoireActivé: locals.observatoireActivé,
    maintenance: locals.maintenance ?? null,
    origine: process.env.URL_BASE_MSC ?? 'https://messervices.cyber.gouv.fr',
    delaiAvis: process.env.DELAI_AFFICHAGE_AVIS_UTILISATEUR,
    matomo: process.env.MATOMO_ID,
    tagManager: process.env.MATOMO_URL_TAG_MANAGER,
    verification: process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION,
    sentry: process.env.SENTRY_DSN,
    environnementSentry: process.env.SENTRY_ENVIRONNEMENT,
  };
};
