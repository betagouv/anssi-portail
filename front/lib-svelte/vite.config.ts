/// <reference types="vitest/config" />

import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createLogger, defineConfig, loadEnv } from 'vite';

import { aliasSvelte } from './alias.plugin.ts';
import { appEnvDepuisValeur } from './src/app-env.ts';
import { injecteNonce } from './src/utils/injecteNonce.plugin.ts';
import { retireCustomElementUiKit } from './src/utils/retireCustomElementUiKit.plugin.ts';

// Le `.env` est à la racine du dépôt, deux dossiers au-dessus de ce fichier, indépendamment du cwd d'où `vite` est lancé.
const racineDuDepot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const loggerPersonnalise = createLogger();
const loggerWarnOnce = loggerPersonnalise.warnOnce;

loggerPersonnalise.warnOnce = (msg, options) => {
  const regexp =
    /assets\/.* referenced in \/assets\/.* didn't resolve at build time, it will remain unchanged to be resolved at runtime/;
  if (msg.match(regexp)) return;

  loggerWarnOnce(msg, options);
};

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, racineDuDepot, '');
  const portDev = Number(env.SVELTE_DEV_PORT ?? process.env.SVELTE_DEV_PORT ?? 3001);
  const estExposeSurLeLan = command === 'serve' && mode === 'development' && process.env.HOST === '0.0.0.0';
  const portServeur = Number(env.PORT ?? process.env.PORT ?? 3000);
  const originesLocales = [
    `http://localhost:${portServeur}`,
    ...Object.values(networkInterfaces())
      .flatMap((interfaces) => interfaces ?? [])
      .filter(({ family }) => family === 'IPv4')
      .map(({ address }) => `http://${address}:${portServeur}`),
  ];
  return {
    base: './',
    // En développement, le prégroupement du UI Kit contournerait la transformation de DsfrHeader.
    optimizeDeps: { exclude: ['@lab-anssi/ui-kit'] },
    define: {
      // `loadEnv` ne lit que les fichiers `.env` présents sur le disque : sans fichier `.env`
      // (cas de la CI, où `.env` est gitignoré), il ne reprend pas la variable déjà présente
      // dans `process.env` (ex. injectée par `clever env`). D'où le fallback explicite.
      'import.meta.env.FEATURE_FLAG_BADGE_CYBERDEPART': JSON.stringify(
        env.FEATURE_FLAG_BADGE_CYBERDEPART ?? process.env.FEATURE_FLAG_BADGE_CYBERDEPART ?? 'false'
      ),

      'import.meta.env.APP_ENV': JSON.stringify(appEnvDepuisValeur(env.APP_ENV)),
    },
    plugins: [
      retireCustomElementUiKit(/DsfrHeader\.svelte$/),
      svelte({ emitCss: false }),
      sentryVitePlugin({
        disable: !process.env.SENTRY_AUTH_TOKEN || process.env.NODE_ENV !== 'production',
        project: process.env.SENTRY_PROJET,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        url: process.env.SENTRY_URL,
        applicationKey: 'mes-services-cyber',
      }),
      injecteNonce(),
      aliasSvelte(),
    ],
    build: {
      cssCodeSplit: false,
      outDir: 'dist/client',
      rolldownOptions: {
        input: {
          'a-propos': 'src/main-a-propos.ts',
          accessibilite: 'src/main-accessibilite.ts',
          securite: 'src/main-securite.ts',
          'prestataires-labellises': 'src/main-prestataires-labellises.ts',
          cgu: 'src/main-cgu.ts',
          confidentialite: 'src/main-confidentialite.ts',
          'mentions-legales': 'src/main-mentions-legales.ts',
          accueil: 'src/main-accueil.ts',
          'pied-de-page': 'src/main-pied-de-page.ts',
          connexion: 'src/main-connexion.ts',
          'metadonnees-connexion': 'src/main-metadonnees-connexion.ts',
          inscription: 'src/main-inscription.ts',
          '403': 'src/main-403.ts',
          '404': 'src/main-404.ts',
          maintenance: 'src/main-maintenance.ts',
          'abonnement-infolettre': 'src/main-abonnement-infolettre.ts',
          'apres-authentification': 'src/main-apres-authentification.ts',
          article: 'src/main-article.ts',
          'avis-utilisateur': 'src/main-avis-utilisateur.ts',
          'bandeau-maintenance': 'src/main-bandeau-maintenance.ts',

          'bouton-favori': 'src/main-bouton-favori.ts',
          'campagne-de-sensibilisation': 'src/main-campagne-de-sensibilisation.ts',

          'centre-aide': 'src/main-centre-aide.ts',
          'confirmation-abonnement-infolettre': 'src/main-confirmation-abonnement-infolettre.ts',
          'conseils-cyber': 'src/main-conseils-cyber.ts',
          'creation-compte': 'src/main-creation-compte.ts',
          'demande-aide-mon-aide-cyber': 'src/main-demande-aide-mon-aide-cyber.ts',

          'fiche-item-cyber': 'src/main-fiche-item-cyber.ts',
          'entete-site': 'src/main-entete-site.ts',

          'favoris-partages': 'src/main-favoris-partages.ts',
          'fil-ariane': 'src/main-fil-ariane.ts',
          'gestion-guides': 'src/main-gestion-guides.ts',

          'integrer-webc': 'src/main-integrer-webc.ts',
          'maturite-utilisateur': 'src/main-maturite-utilisateur.ts',
          'mini-test-hameconnage': 'src/main-mini-test-hameconnage.ts',
          'mini-test-hameconnage-test': 'src/main-mini-test-hameconnage-test.ts',
          'mini-test-reflexe-cyber': 'src/main-mini-test-reflexe-cyber.ts',
          'mini-test-reflexe-cyber-parcours': 'src/main-mini-test-reflexe-cyber-parcours.ts',
          'mini-test-vrai-faux': 'src/main-mini-test-vrai-faux.ts',
          'mini-test-vrai-faux-quiz': 'src/main-mini-test-vrai-faux-quiz.ts',
          'mini-tests': 'src/main-mini-tests.ts',
          'module-cyberdepart': 'src/main-module-cyberdepart.ts',
          'niveaux-maturite': 'src/main-niveaux-maturite.ts',
          'page-directive-nis2': 'src/main-page-directive-nis2.ts',
          'parcours-complet': 'src/main-parcours-complet.ts',
          'parcours-cyberdepart': 'src/main-parcours-cyberdepart.ts',
          'parcours-securisation': 'src/main-parcours-securisation.ts',
          'parcours-securisation-complet': 'src/main-parcours-securisation-complet.ts',

          'resultats-session-groupe': 'src/main-resultats-session-groupe.ts',
          'session-groupe': 'src/main-session-groupe.ts',
          'simulateur-nis2': 'src/main-simulateur-nis2.ts',
          'tableau-de-bord': 'src/main-tableau-de-bord.ts',
          'test-maturite': 'src/main-test-maturite.ts',
          associations: 'src/main-associations.ts',
          catalogue: 'src/main-catalogue.ts',
          collectivites: 'src/main-collectivites.ts',
          contacts: 'src/main-contacts.ts',
          entreprises: 'src/main-entreprises.ts',
          exposition: 'src/main-exposition.ts',
          favoris: 'src/main-favoris.ts',
          financements: 'src/main-financements.ts',
          'generateur-pssi': 'src/main-generateur-pssi.ts',
          guide: 'src/main-guide.ts',
          matomo: 'src/suivi/matomo.ts',
          mesure: 'src/main-mesure.ts',
          module: 'src/main-module.ts',
          observatoire: 'src/main-observatoire.ts',
          sante: 'src/main-sante.ts',
          sentry: 'src/main-sentry.ts',
          statistiques: 'src/main-statistiques.ts',
        },
        output: {
          entryFileNames: `assets/[name].js`,
          assetFileNames: `assets/[name].[ext]`,
        },
      },
      sourcemap: true,
    },
    customLogger: loggerPersonnalise,
    server: {
      host: estExposeSurLeLan ? '0.0.0.0' : undefined,
      port: portDev,
      cors: estExposeSurLeLan ? { origin: originesLocales } : undefined,
    },
  };
});
