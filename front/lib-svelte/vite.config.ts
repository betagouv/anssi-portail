/// <reference types="vitest/config" />

import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { compile } from 'sass';
import { createLogger, defineConfig, loadEnv } from 'vite';

import { aliasSvelte } from './alias.plugin.ts';
import { appEnvDepuisValeur } from './src/app-env.ts';
import { injecteNonce } from './src/utils/injecteNonce.plugin.ts';
import { retireCustomElementUiKit } from './src/utils/retireCustomElementUiKit.plugin.ts';
import { variablesUiKit } from './vite.config.commun.ts';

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
      ...variablesUiKit,
      // `loadEnv` ne lit que les fichiers `.env` présents sur le disque : sans fichier `.env`
      // (cas de la CI, où `.env` est gitignoré), il ne reprend pas la variable déjà présente
      // dans `process.env` (ex. injectée par `clever env`). D'où le fallback explicite.
      'import.meta.env.FEATURE_FLAG_BADGE_CYBERDEPART': JSON.stringify(
        env.FEATURE_FLAG_BADGE_CYBERDEPART ?? process.env.FEATURE_FLAG_BADGE_CYBERDEPART ?? 'false'
      ),
      'import.meta.env.DELAI_AFFICHAGE_AVIS_UTILISATEUR': JSON.stringify(
        env.DELAI_AFFICHAGE_AVIS_UTILISATEUR ?? process.env.DELAI_AFFICHAGE_AVIS_UTILISATEUR ?? ''
      ),
      'import.meta.env.MATOMO_ID': JSON.stringify(env.MATOMO_ID ?? process.env.MATOMO_ID ?? ''),
      'import.meta.env.MATOMO_URL_TAG_MANAGER': JSON.stringify(
        env.MATOMO_URL_TAG_MANAGER ?? process.env.MATOMO_URL_TAG_MANAGER ?? ''
      ),
      'import.meta.env.SENTRY_DSN': JSON.stringify(env.SENTRY_DSN ?? process.env.SENTRY_DSN ?? ''),
      'import.meta.env.SENTRY_ENVIRONNEMENT': JSON.stringify(
        env.SENTRY_ENVIRONNEMENT ?? process.env.SENTRY_ENVIRONNEMENT ?? ''
      ),

      'import.meta.env.APP_ENV': JSON.stringify(appEnvDepuisValeur(env.APP_ENV)),
    },
    plugins: [
      retireCustomElementUiKit(/DsfrHeader\.svelte$/),
      {
        name: 'styles-portail',
        apply: 'build',
        buildStart() {
          for (const nom of ['dsfr', 'site', 'fonts']) {
            const résultat = compile(path.join(racineDuDepot, 'front/assets/styles', nom + '.scss'));
            for (const fichier of résultat.loadedUrls) this.addWatchFile(fileURLToPath(fichier));
            this.emitFile({ type: 'asset', fileName: 'styles/' + nom + '.css', source: résultat.css });
          }
        },
      },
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
          'a-propos': 'src/points-d-entree/a-propos.ts',
          accessibilite: 'src/points-d-entree/accessibilite.ts',
          securite: 'src/points-d-entree/securite.ts',
          'prestataires-labellises': 'src/points-d-entree/prestataires-labellises.ts',
          cgu: 'src/points-d-entree/cgu.ts',
          confidentialite: 'src/points-d-entree/confidentialite.ts',
          'mentions-legales': 'src/points-d-entree/mentions-legales.ts',
          accueil: 'src/points-d-entree/accueil.ts',
          'pied-de-page': 'src/points-d-entree/pied-de-page.ts',
          connexion: 'src/points-d-entree/connexion.ts',
          'metadonnees-connexion': 'src/points-d-entree/metadonnees-connexion.ts',
          inscription: 'src/points-d-entree/inscription.ts',
          '403': 'src/points-d-entree/403.ts',
          '404': 'src/points-d-entree/404.ts',
          maintenance: 'src/points-d-entree/maintenance.ts',
          'abonnement-infolettre': 'src/points-d-entree/abonnement-infolettre.ts',
          'apres-authentification': 'src/points-d-entree/apres-authentification.ts',
          article: 'src/points-d-entree/article.ts',
          'avis-utilisateur': 'src/points-d-entree/avis-utilisateur.ts',
          'bandeau-maintenance': 'src/points-d-entree/bandeau-maintenance.ts',

          'bouton-favori': 'src/points-d-entree/bouton-favori.ts',
          'campagne-de-sensibilisation': 'src/points-d-entree/campagne-de-sensibilisation.ts',

          'centre-aide': 'src/points-d-entree/centre-aide.ts',
          'confirmation-abonnement-infolettre': 'src/points-d-entree/confirmation-abonnement-infolettre.ts',
          'conseils-cyber': 'src/points-d-entree/conseils-cyber.ts',
          'creation-compte': 'src/points-d-entree/creation-compte.ts',
          'demande-aide-mon-aide-cyber': 'src/points-d-entree/demande-aide-mon-aide-cyber.ts',

          'fiche-item-cyber': 'src/points-d-entree/fiche-item-cyber.ts',
          'entete-site': 'src/points-d-entree/entete-site.ts',

          'favoris-partages': 'src/points-d-entree/favoris-partages.ts',
          'fil-ariane': 'src/points-d-entree/fil-ariane.ts',
          'gestion-guides': 'src/points-d-entree/gestion-guides.ts',

          'integrer-webc': 'src/points-d-entree/integrer-webc.ts',
          'maturite-utilisateur': 'src/points-d-entree/maturite-utilisateur.ts',
          'mini-test-hameconnage': 'src/points-d-entree/mini-test-hameconnage.ts',
          'mini-test-hameconnage-test': 'src/points-d-entree/mini-test-hameconnage-test.ts',
          'mini-test-reflexe-cyber': 'src/points-d-entree/mini-test-reflexe-cyber.ts',
          'mini-test-reflexe-cyber-parcours': 'src/points-d-entree/mini-test-reflexe-cyber-parcours.ts',
          'mini-test-vrai-faux': 'src/points-d-entree/mini-test-vrai-faux.ts',
          'mini-test-vrai-faux-quiz': 'src/points-d-entree/mini-test-vrai-faux-quiz.ts',
          'mini-tests': 'src/points-d-entree/mini-tests.ts',
          'module-cyberdepart': 'src/points-d-entree/module-cyberdepart.ts',
          'niveaux-maturite': 'src/points-d-entree/niveaux-maturite.ts',
          'page-directive-nis2': 'src/points-d-entree/page-directive-nis2.ts',
          'parcours-complet': 'src/points-d-entree/parcours-complet.ts',
          'parcours-cyberdepart': 'src/points-d-entree/parcours-cyberdepart.ts',
          'parcours-securisation': 'src/points-d-entree/parcours-securisation.ts',
          'parcours-securisation-complet': 'src/points-d-entree/parcours-securisation-complet.ts',

          'resultats-session-groupe': 'src/points-d-entree/resultats-session-groupe.ts',
          'session-groupe': 'src/points-d-entree/session-groupe.ts',
          'simulateur-nis2': 'src/points-d-entree/simulateur-nis2.ts',
          'tableau-de-bord': 'src/points-d-entree/tableau-de-bord.ts',
          'test-maturite': 'src/points-d-entree/test-maturite.ts',
          associations: 'src/points-d-entree/associations.ts',
          catalogue: 'src/points-d-entree/catalogue.ts',
          collectivites: 'src/points-d-entree/collectivites.ts',
          contacts: 'src/points-d-entree/contacts.ts',
          entreprises: 'src/points-d-entree/entreprises.ts',
          exposition: 'src/points-d-entree/exposition.ts',
          favoris: 'src/points-d-entree/favoris.ts',
          financements: 'src/points-d-entree/financements.ts',
          'generateur-pssi': 'src/points-d-entree/generateur-pssi.ts',
          guide: 'src/points-d-entree/guide.ts',
          matomo: 'src/points-d-entree/matomo.ts',
          mesure: 'src/points-d-entree/mesure.ts',
          module: 'src/points-d-entree/module.ts',
          observatoire: 'src/points-d-entree/observatoire.ts',
          sante: 'src/points-d-entree/sante.ts',
          sentry: 'src/points-d-entree/sentry.ts',
          statistiques: 'src/points-d-entree/statistiques.ts',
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
