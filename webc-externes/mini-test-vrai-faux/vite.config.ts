import { readFileSync } from 'node:fs';
import path, { resolve } from 'node:path';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import cssnano from 'cssnano';
import { defineConfig } from 'vite';

import { remplaceVersionsDansPhp } from './plugin/remplaceVersionsDansPhp.js';

const dirname = import.meta.dirname;

const versionLabUiKit = '2.2.0';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(dirname, 'src/index.ts'),
      name: 'WebComponents',
      fileName: 'mini-test-vrai-faux',
      formats: ['iife'],
    },
    outDir: 'dist-' + (process.env.ENV ?? 'prod'),
  },
  resolve: {
    alias: {
      '/assets': path.resolve(dirname, '../../msc/static/assets'),
      src: path.resolve(dirname, 'src'),
      $lib: path.resolve(dirname, '../../msc/src/lib'),
    },
  },
  css: {
    postcss: {
      plugins: [
        cssnano({
          options: {
            discardComments: {
              removeAll: true,
            },
          },
        }),
      ],
    },
    preprocessorOptions: {
      scss: {
        loadPaths: [
          '../../msc/static/assets/fonts',
          '../../msc/static/assets/icones',
          '../../msc/static/assets/images',
          '../../msc/src/styles',
        ],
        quietDeps: true,
      },
    },
  },
  plugins: [
    svelte({
      compilerOptions: { customElement: true },
      emitCss: true,
      preprocess: vitePreprocess(),
    }),
    remplaceVersionsDansPhp(versionLabUiKit, process.env.VERSION ?? '1.0', process.env.ENV ?? 'prod'),
  ],
});
