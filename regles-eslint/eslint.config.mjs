// @ts-check
import { defineConfig } from 'eslint/config';

import { createConfig } from '../eslint.config.base.mjs';

export default defineConfig(createConfig(import.meta.dirname), {
  // Le lint de la configuration contrôle une fois tous les chemins de l’index Git.
  files: ['eslint.config.mjs'],
  rules: { 'chemins-git/ascii': ['error', 'index'] },
});
