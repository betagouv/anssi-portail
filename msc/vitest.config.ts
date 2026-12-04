import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

import { résoutPlateforme } from './plateforme.plugin.js';
import chemins from './tsconfig.chemins.json' with { type: 'json' };

const aliasServeur = Object.entries(chemins.compilerOptions.paths)
  .filter(([nom]) => nom !== '@plateforme/*')
  .map(([nom, [chemin]]) => ({
    find: nom.replace('/*', ''),
    replacement: resolve(import.meta.dirname, chemin.replace('/*', '')),
  }));

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [svelte(), résoutPlateforme()],
        resolve: { alias: { $lib: resolve(import.meta.dirname, 'src/lib') } },
        test: {
          name: 'interface',
          include: ['tests/**/*.{test,spec}.{js,ts}'],
          exclude: [
            'tests/server/**',
            'tests/commandes/**',
            'tests/lib/nis2-simulateur/metier/**',
            '**/*.http.spec.ts',
          ],
          fsModuleCache: true,
          setupFiles: ['vitest-localstorage-mock'],
        },
      },
      {
        resolve: { conditions: ['anssi-portail:source'], alias: aliasServeur },
        test: {
          name: 'serveur',
          include: [
            'tests/server/**/*.spec.ts',
            'tests/commandes/**/*.spec.ts',
            'tests/lib/nis2-simulateur/metier/**/*.spec.ts',
            'tests/routes/**/*.http.spec.ts',
          ],
          environment: 'node',
          pool: 'vmForks',
          allowOnly: false,
          restoreMocks: true,
          unstubEnvs: true,
        },
      },
    ],
  },
});
