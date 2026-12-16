import { defineConfig } from 'oxfmt';

import tsconfigSvelte from './front/lib-svelte/tsconfig.json' with { type: 'json' };

const aliasSvelte = Object.keys(tsconfigSvelte.compilerOptions.paths)
  .filter((alias) => alias !== '@plateforme/*')
  .map((alias) => alias.replace(/\/\*$/, '/**'));

export default defineConfig({
  printWidth: 120,
  singleQuote: true,
  trailingComma: 'es5',
  svelte: true,
  sortPackageJson: false,
  sortImports: {
    customGroups: [
      { groupName: 'anssi-portail', elementNamePattern: ['@anssi-portail/**'] },
      { groupName: 'plateforme', elementNamePattern: ['@plateforme/**'] },
      { groupName: 'metier', elementNamePattern: ['@metier/**'] },
      { groupName: 'backend', elementNamePattern: ['@api/**', '@bus/**', '@infra/**'] },
      { groupName: 'alias-svelte', elementNamePattern: aliasSvelte },
      { groupName: 'relatif', elementNamePattern: ['.', '..', './**', '../**'] },
    ],
    groups: [
      'builtin',
      ['external', 'internal', 'subpath', 'style', 'unknown'],
      { newlinesBetween: true },
      'anssi-portail',
      { newlinesBetween: true },
      'plateforme',
      'metier',
      'backend',
      'alias-svelte',
      { newlinesBetween: true },
      'relatif',
    ],
    newlinesBetween: false,
    sortSideEffects: false,
  },
  ignorePatterns: [
    'front/**/*.html',
    '!front/lib-svelte/**/*.html',
    '**/dist/**',
    '**/dist-*/**',
    '**/AGENTS.md',
    '.agents/**',
    '.serena/**',
    '**/*.toml',
    'pnpm-lock.yaml',
  ],
});
