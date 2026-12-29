/// <reference types="vite/client" />

import type { AppEnv } from './app-env';

declare global {
  interface ImportMetaEnv {
    readonly VERSION_UI_KIT: string;
    readonly APP_ENV: AppEnv;
    readonly FEATURE_FLAG_BADGE_CYBERDEPART: string;
    readonly DELAI_AFFICHAGE_AVIS_UTILISATEUR: string;
    readonly MATOMO_ID: string;
    readonly MATOMO_URL_TAG_MANAGER: string;
    readonly SENTRY_DSN: string;
    readonly SENTRY_ENVIRONNEMENT: string;
  }
}
