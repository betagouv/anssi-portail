import { execFileSync } from 'node:child_process';
import { relative } from 'node:path';
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

/** @type {import('eslint').ESLint.Plugin} */
const cheminsGit = {
  rules: {
    ascii: {
      meta: {
        type: 'problem',
        schema: [{ enum: ['index'] }],
        messages: {
          cheminNonAscii: 'Le chemin {{ chemin }} doit contenir uniquement des caractères ASCII.',
        },
      },
      create(contexte) {
        return {
          Program(nœud) {
            const chemins =
              contexte.options[0] === 'index'
                ? execFileSync('git', ['ls-files', '--cached', '--deduplicate', '-z'], {
                    cwd: import.meta.dirname,
                    encoding: 'utf8',
                  }).split('\0')
                : [relative(import.meta.dirname, contexte.physicalFilename)];

            for (const chemin of chemins) {
              if (/\P{ASCII}/u.test(chemin)) {
                contexte.report({
                  node: nœud,
                  messageId: 'cheminNonAscii',
                  data: { chemin: JSON.stringify(chemin) },
                });
              }
            }
          },
        };
      },
    },
  },
};

export function createConfig(tsconfigRootDir, { autoriseImportAxios = false } = {}) {
  return defineConfig(
    {
      ignores: ['dist/**', 'node_modules/**'],
    },
    {
      linterOptions: {
        reportUnusedDisableDirectives: 'error',
      },
      plugins: { 'chemins-git': cheminsGit },
      rules: { 'chemins-git/ascii': 'error' },
    },
    {
      files: ['**/*.ts', '**/*.svelte'],
      rules: {
        'no-restricted-imports': autoriseImportAxios
          ? 'off'
          : [
              'error',
              {
                paths: [
                  {
                    name: 'axios',
                    message: "Utilise '@anssi-portail/axios' à la place.",
                  },
                ],
                patterns: [
                  {
                    group: ['axios/*'],
                    message: "Utilise '@anssi-portail/axios' à la place.",
                  },
                ],
              },
            ],
      },
    },
    {
      files: ['**/*.ts'],
      extends: [eslint.configs.recommended, tseslint.configs.recommended],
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
        'no-console': 'error',
      },
      languageOptions: {
        parserOptions: {
          tsconfigRootDir,
        },
      },
    }
  );
}
