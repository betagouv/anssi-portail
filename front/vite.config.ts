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

// Le `.env` est à la racine du dépôt, un dossier au-dessus de ce fichier, indépendamment du cwd d'où `vite` est lancé.
const racineDuDepot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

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
          for (const nom of ['site', 'fonts']) {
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
        input: { client: 'src/client.ts' },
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
