import { readFileSync } from 'node:fs';
import path, { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import cssnano from 'cssnano';
import { defineConfig } from 'vite';

import { remplaceVersionsDansPhp } from './plugin/remplaceVersionsDansPhp';

const espaceDeTravail = readFileSync(resolve(__dirname, '..', '..', 'pnpm-workspace.yaml'), 'utf-8');
const catalogue = new RegExp(/^catalog:\n((?: {2}.*\n?)+)/m).exec(espaceDeTravail)?.[1] ?? '';
const version_lab_ui_kit = new RegExp(/^\s*['"]?@lab-anssi\/ui-kit['"]?:\s*['"]?([^\s'"#]+)/m).exec(catalogue)?.[1];

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'WebComponents',
      fileName: 'demande-diag',
      formats: ['iife'],
    },
    outDir: 'dist-' + (process.env.ENV ?? 'prod'),
  },
  resolve: {
    alias: {
      '/assets': path.resolve(__dirname, '../../front/assets'),
      src: path.resolve(__dirname, 'src'),
      $lib: path.resolve(__dirname, 'src/lib'),
    },
  },
  css: {
    postcss: {
      plugins: [
        cssnano({
          preset: [
            'default',
            {
              discardEmpty: true,
              discardComments: {
                removeAll: true,
              },
            },
          ],
        }),
      ],
    },
    preprocessorOptions: {
      scss: {
        loadPaths: [
          '../../front/assets/fonts',
          '../../front/assets/icones',
          '../../front/assets/images',
          '../../front/assets/styles',
        ],
        quietDeps: true,
      },
    },
  },
  plugins: [
    svelte({
      compilerOptions: { customElement: true },
      emitCss: true,
    }),
    remplaceVersionsDansPhp(version_lab_ui_kit ?? '1.0', process.env.VERSION ?? '1.0', process.env.ENV ?? 'prod'),
  ],
});
