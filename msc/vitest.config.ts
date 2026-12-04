import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

import { résoutPlateforme } from './plateforme.plugin.js';

export default defineConfig({
  test: {
    root: './tests',
    fsModuleCache: true,
    setupFiles: ['vitest-localstorage-mock'],
  },
  resolve: { alias: { $lib: resolve(import.meta.dirname, 'src/lib') } },
  plugins: [svelte(), résoutPlateforme()],
});
