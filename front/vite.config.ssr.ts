import { readFileSync } from 'node:fs';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type UserConfig } from 'vite';

import { aliasSvelte } from './alias.plugin.ts';
import { injecteNonce } from './src/utils/injecteNonce.plugin.ts';
import { retireCustomElementUiKit } from './src/utils/retireCustomElementUiKit.plugin.ts';
import { variablesUiKit } from './vite.config.commun.ts';

const rolldownOptions: NonNullable<UserConfig['build']>['rolldownOptions'] = {
  input: { serveur: 'src/serveur.ts' },
  output: {
    entryFileNames: `assets/[name].js`,
    assetFileNames: `assets/[name].[ext]`,
  },
  external: [
    'svelte',
    /^svelte\//, // couvre svelte/internal/server, svelte/store, etc.
  ],
};

// https://vite.dev/config/
export const configSsr: UserConfig = {
  define: {
    ...variablesUiKit,
    'import.meta.env.VERSION_UI_KIT': JSON.stringify(
      JSON.parse(readFileSync(new URL('./node_modules/@lab-anssi/ui-kit/package.json', import.meta.url), 'utf8'))
        .version
    ),
  },
  plugins: [
    retireCustomElementUiKit(),
    svelte({
      compilerOptions: {
        css: 'injected',
      },
    }),
    injecteNonce(),
    aliasSvelte(),
  ],
  build: {
    ssr: true,
    cssCodeSplit: false,
    outDir: 'dist/serveur',
    rolldownOptions,
  },
} as const;

export default defineConfig(configSsr);
