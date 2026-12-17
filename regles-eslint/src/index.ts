import * as htmlParser from '@html-eslint/parser';
import type { TSESLint } from '@typescript-eslint/utils';
import type { ESLint } from 'eslint';
import type { ConfigObject } from 'eslint/config';

import { markdown } from './analyse-texte-source/markdown.js';
import césures from './cesures.js';
import espacesInsécablesPonctuationFrancaise from './espaces-insecables-ponctuation-francaise.js';
import routeSansValidation from './route-sans-validation.js';

const rules: Record<string, TSESLint.LooseRuleDefinition> = {
  césures,
  'espaces-insécables-ponctuation-francaise': espacesInsécablesPonctuationFrancaise,
  'route-sans-validation': routeSansValidation,
};

// Les types de règles de typescript-eslint et d’ESLint diffèrent à la frontière du plugin.
const plugin = { rules } as ESLint.Plugin;

const fichiersDeTest = ['**/*.{spec,test}.svelte', '**/{test,tests,__tests__,fixtures,__fixtures__}/**'];

const configs: Record<'all' | 'svelte' | 'html' | 'markdown', ConfigObject[]> = {
  all: [
    {
      languageOptions: {
        parserOptions: {
          projectService: true,
        },
      },
      plugins: {
        'regles-eslint': plugin,
      },
      rules: {
        'regles-eslint/route-sans-validation': 'error',
      },
    },
  ],
  // Le parser `svelte-eslint-parser` doit être fourni par le consommateur (ex. `eslint-plugin-svelte`).
  svelte: [
    {
      files: ['**/*.svelte'],
      plugins: {
        'regles-eslint': plugin,
      },
      rules: {
        'regles-eslint/espaces-insécables-ponctuation-francaise': 'error',
      },
    },
    {
      files: ['**/*.svelte'],
      ignores: fichiersDeTest,
      rules: { 'regles-eslint/césures': 'error' },
    },
  ],
  markdown: [
    {
      files: ['**/*.md'],
      processor: markdown,
      languageOptions: {
        parser: htmlParser,
        parserOptions: { templateEngineSyntax: { '{{': '}}', '{%': '%}' } },
      },
      plugins: { 'regles-eslint': plugin },
      rules: { 'regles-eslint/espaces-insécables-ponctuation-francaise': 'error', 'regles-eslint/césures': 'error' },
    },
  ],
  html: [
    {
      files: ['**/*.html'],
      languageOptions: {
        parser: htmlParser,
        parserOptions: {
          frontmatter: true,
          templateEngineSyntax: { '{{': '}}', '{%': '%}' },
        },
      },
      plugins: { 'regles-eslint': plugin },
      rules: { 'regles-eslint/espaces-insécables-ponctuation-francaise': 'error', 'regles-eslint/césures': 'error' },
    },
  ],
};

export default {
  rules,
  configs,
};
