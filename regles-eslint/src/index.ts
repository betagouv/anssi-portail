import * as htmlParser from '@html-eslint/parser';
import type { TSESLint } from '@typescript-eslint/utils';
import type { ESLint } from 'eslint';
import type { ConfigObject } from 'eslint/config';

import espacesInsécablesPonctuationFrancaise from './espaces-insecables-ponctuation-francaise.js';
import { markdown } from './espaces-insecables-ponctuation-francaise/markdown.js';

const rules: Record<string, TSESLint.LooseRuleDefinition> = {
  'espaces-insécables-ponctuation-francaise': espacesInsécablesPonctuationFrancaise,
};

// Les types de règles de typescript-eslint et d’ESLint diffèrent à la frontière du plugin.
const plugin = { rules } as ESLint.Plugin;

const configs: Record<'svelte' | 'html' | 'markdown', ConfigObject[]> = {
  // Le parser `svelte-eslint-parser` doit être fourni par le consommateur (ex. `eslint-plugin-svelte`).
  svelte: [
    {
      files: ['**/*.svelte'],
      plugins: {
        'regles-eslint': plugin,
      },
      rules: {
        'regles-eslint/espaces-insécables-ponctuation-francaise': 'warn',
      },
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
      rules: { 'regles-eslint/espaces-insécables-ponctuation-francaise': 'warn' },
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
      rules: { 'regles-eslint/espaces-insécables-ponctuation-francaise': 'warn' },
    },
  ],
};

export default {
  rules,
  configs,
};
