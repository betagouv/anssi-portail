// @ts-check
import svelte from 'eslint-plugin-svelte';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import reglesEslint from 'regles-eslint';
import tseslint from 'typescript-eslint';

import { createConfig } from '../eslint.config.base.mjs';
import svelteConfig from './svelte.config.js';

export default defineConfig(
  { ignores: ['dist-dev/**', '_site/**', 'lib-svelte/**', 'vendor/**', 'assets/**'] },
  createConfig(import.meta.dirname, { autoriseImportAxios: true }),
  ...reglesEslint.configs.html,
  ...reglesEslint.configs.markdown,
  ...svelte.configs.recommended,
  { extends: [reglesEslint.configs.svelte] },
  {
    files: ['**/*.svelte.ts'],
    languageOptions: {
      parser: tseslint.parser,
    },
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.svelte'],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: tseslint.parser,
        tsconfigRootDir: import.meta.dirname,
        svelteConfig,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: false,
        },
      ],

      'svelte/no-inline-styles': [
        'error',
        {
          allowTransitions: true,
        },
      ],
    },
  },
  {
    files: ['**/*.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  }
);
