import { readFileSync } from 'node:fs';
import path from 'node:path';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import adapter from '@sveltejs/adapter-node';
import { getRequest } from '@sveltejs/kit/node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, loadEnv } from 'vite';

import { kitUiPourLeSsr } from './kitUiSsr.preprocess.ts';
import { résoutPlateforme } from './plateforme.plugin.ts';
import { prépareRequêteKit } from './requeteKit.mjs';
import { appEnvDepuisValeur } from './src/lib/app-env.ts';
import { injecteNonce } from './src/lib/utils/injecteNonce.plugin.ts';

export default defineConfig(({ mode }) => {
  const adaptateurNode = adapter({ out: 'dist/site', precompress: false });
  const env = {
    ...loadEnv(mode, path.resolve(import.meta.dirname, '..'), ['APP_ENV', 'FEATURE_FLAG_']),
    ...process.env,
  };
  const kitUI = JSON.parse(
    readFileSync(new URL('./node_modules/@lab-anssi/ui-kit/package.json', import.meta.url), 'utf8')
  );
  return {
    server: {
      fs: {
        allow: [
          import.meta.dirname,
          ...['axios', 'contacts-sectoriels'].map((paquet) => path.resolve(import.meta.dirname, '..', paquet, 'dist')),
        ],
      },
    },
    optimizeDeps: { include: ['@sentry/browser'] },
    css: {
      preprocessorOptions: { scss: { loadPaths: [path.resolve(import.meta.dirname, 'src/styles')] } },
    },
    ssr: { external: ['isomorphic-dompurify'] },
    resolve: { alias: { $lib: path.resolve(import.meta.dirname, 'src/lib') }, dedupe: ['svelte'] },
    define: {
      'import.meta.env.MSC_SVELTEKIT': 'true',
      'import.meta.env.VERSION_KIT_UI': JSON.stringify(kitUI.version),
      'import.meta.env.FEATURE_FLAG_BADGE_CYBERDEPART': JSON.stringify(env.FEATURE_FLAG_BADGE_CYBERDEPART ?? 'false'),
      'import.meta.env.FEATURE_FLAG_ESPACE_CONNECTE': JSON.stringify(env.FEATURE_FLAG_ESPACE_CONNECTE ?? 'false'),
      'import.meta.env.APP_ENV': JSON.stringify(appEnvDepuisValeur(env.APP_ENV)),
    },
    plugins: [
      injecteNonce(),
      résoutPlateforme(),
      sveltekit({
        preprocess: [vitePreprocess(), kitUiPourLeSsr],
        dynamicCompileOptions({ filename, compileOptions }) {
          if (compileOptions.generate === 'client' && filename.endsWith('/ui/Lien.svelte')) {
            return { customElement: true };
          }
        },
        adapter: {
          ...adaptateurNode,
          vite: {
            ...adaptateurNode.vite,
            getRequest: (options) => {
              const requête = prépareRequêteKit(options.request);
              return Object.assign(getRequest({ ...options, request: requête }), { msc: requête.msc });
            },
          },
        },
        csp: { mode: 'nonce', directives: { 'script-src': ['self'], 'style-src': ['self'] } },
      }),
      sentryVitePlugin({
        applicationKey: 'mes-services-cyber',
        telemetry: false,
        sourcemaps: { disable: !process.env.CI || !process.env.SENTRY_AUTH_TOKEN },
        release: {
          create: Boolean(process.env.CI && process.env.SENTRY_AUTH_TOKEN),
          finalize: Boolean(process.env.CI && process.env.SENTRY_AUTH_TOKEN),
        },
        project: process.env.SENTRY_PROJET,
        authToken: process.env.SENTRY_AUTH_TOKEN,
        url: process.env.SENTRY_URL,
      }),
    ],
    build: { sourcemap: 'hidden' },
  };
});
