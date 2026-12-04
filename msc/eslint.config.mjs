// @ts-check
import svelte from 'eslint-plugin-svelte';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import reglesEslint from 'regles-eslint';
import tseslint from 'typescript-eslint';

import { createConfig } from '../eslint.config.base.mjs';

export default defineConfig(
  globalIgnores(['.svelte-kit/**', 'dist/**', 'static/assets/**', 'test-accessibilite/rapport/**', 'test-results/**']),
  createConfig(import.meta.dirname),
  {
    files: ['migrations/**/*.ts', 'commandes/**/*.ts'],
    rules: { 'no-console': 'off' },
  },
  ...svelte.configs.recommended,
  { extends: [reglesEslint.configs.svelte] },
  {
    // Ces composants reçoivent leur URL de l'appelant, y compris dans les Web Components autonomes.
    files: ['src/lib/catalogue/CarteItem.svelte', 'src/lib/ui/{Lien,Tuile}.svelte'],
    rules: { 'svelte/no-navigation-without-resolve': 'off' },
  },
  ...reglesEslint.configs.html,
  ...reglesEslint.configs.markdown,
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
