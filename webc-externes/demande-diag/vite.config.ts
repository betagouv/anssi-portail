import path, { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import cssnano from 'cssnano';
import { defineConfig } from 'vite';

import { remplaceVersionsDansPhp } from './plugin/remplaceVersionsDansPhp';

const versionLabUiKit = '2.2.0';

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
    remplaceVersionsDansPhp(versionLabUiKit, process.env.VERSION ?? '1.0', process.env.ENV ?? 'prod'),
  ],
});
