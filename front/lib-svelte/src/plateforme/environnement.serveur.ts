import { appEnvDepuisValeur, type AppEnv } from '../app-env';

export const estServeur = true;

export const appEnv: AppEnv = appEnvDepuisValeur(process.env.APP_ENV);
export const estEnvProduction = appEnv === 'production';

export const afficheBadgeCyberdépart = process.env.FEATURE_FLAG_BADGE_CYBERDEPART === 'true';

export const délaiAffichageAvisUtilisateur = process.env.DELAI_AFFICHAGE_AVIS_UTILISATEUR ?? '';

export const configurationMatomo = {
  idSiteMatomo: process.env.MATOMO_ID ?? '',
  urlTagManagerMatomo: process.env.MATOMO_URL_TAG_MANAGER ?? '',
};

export const configurationSentry = {
  dsn: process.env.SENTRY_DSN ?? '',
  environment: process.env.SENTRY_ENVIRONNEMENT ?? '',
};
