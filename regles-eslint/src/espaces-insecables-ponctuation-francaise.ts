import type { Rule } from 'eslint';

import { analyserHtml } from './analyse-texte-source/html.js';
import { cartographierFragment, type Contexte, type NœudSource } from './analyse-texte-source/source.js';
import { analyserSvelte } from './analyse-texte-source/svelte.js';

type Largeur = 'ordinaire' | 'fine';
const ESPACES: Record<Contexte, Record<Largeur, string>> = {
  html: { ordinaire: '&nbsp;', fine: '&#8239;' },
  javascript: { ordinaire: '\\u00a0', fine: '\\u202f' },
};
const largeurPour = (caractère: string): Largeur => (';!?'.includes(caractère) ? 'fine' : 'ordinaire');

/** Une correction : remplace [début, fin[ par une espace insécable. */
interface Anomalie {
  début: number;
  fin: number;
  caractère: string;
  position: 'avant' | 'après';
}

/** Espaces horizontales à normaliser devant la ponctuation ciblée. */
const AVANT_PONCTUATION_RE = /([ \u00a0\u202f\u2009])([:;!?](?=\s|$)|»)/g;

function* trouverAnomalies(texte: string, précédéInterpolation = false): Generator<Anomalie> {
  if (précédéInterpolation && texte.startsWith('»')) {
    yield { début: 0, fin: 0, caractère: '»', position: 'avant' };
  }
  for (const correspondance of texte.matchAll(AVANT_PONCTUATION_RE)) {
    const caractère = correspondance[2]!;
    const attendu = largeurPour(caractère) === 'fine' ? '\u202f' : '\u00a0';
    if (correspondance[1] === attendu) continue;
    const début = correspondance.index;
    yield { début, fin: début + 1, caractère, position: 'avant' };
  }

  /** » collé au mot précédent : insertion pure. */
  for (const correspondance of texte.matchAll(/(?<=\S)»/g)) {
    const début = correspondance.index;
    yield { début, fin: début, caractère: '»', position: 'avant' };
  }

  /** Après « : normaliser les espaces horizontales ou insérer une espace manquante. */
  for (const correspondance of texte.matchAll(/«([ \u00a0\u202f\u2009]?)(?=\S|$)/g)) {
    if (correspondance[1] === '\u00a0') continue;
    const début = correspondance.index + 1;
    yield { début, fin: début + correspondance[1]!.length, caractère: '«', position: 'après' };
  }
}

const meta: Rule.RuleMetaData = {
  type: 'layout',
  fixable: 'whitespace',
  schema: [
    {
      type: 'object',
      properties: {
        balisesIgnorées: { type: 'array', items: { type: 'string' } },
      },
      additionalProperties: false,
    },
  ],
  messages: {
    utiliserNbsp: 'Utiliser une espace {{type}} {{position}} « {{caractère}} » : {{valeur}}.',
  },
};

function créerVérificateur(context: Rule.RuleContext, estIgnoré: (nœud: NœudSource) => boolean) {
  const { sourceCode } = context;
  return function vérifier(
    nœud: NœudSource,
    début = nœud.range[0],
    fin = nœud.range[1],
    contexte: Contexte = 'html',
    interprété?: string | null,
    précédéInterpolation = false
  ) {
    if (estIgnoré(nœud)) return;

    const fragment = cartographierFragment(sourceCode.text.slice(début, fin), début, fin, contexte, interprété);
    if (!fragment) return;
    const { texte, débutSource, finSource } = fragment;

    for (const anomalie of trouverAnomalies(texte, précédéInterpolation)) {
      const débutAnomalie = débutSource(anomalie.début);
      const finAnomalie = anomalie.fin === anomalie.début ? débutAnomalie : finSource(anomalie.fin);
      const largeur = largeurPour(anomalie.caractère);
      const valeur = ESPACES[contexte][largeur];
      context.report({
        loc: {
          start: sourceCode.getLocFromIndex(Math.max(débutAnomalie - 1, début)),
          end: sourceCode.getLocFromIndex(Math.min(finAnomalie + 1, fin)),
        },
        messageId: 'utiliserNbsp',
        data: {
          caractère: anomalie.caractère,
          position: anomalie.position,
          type: largeur === 'fine' ? 'fine insécable' : 'insécable',
          valeur,
        },
        fix: (fixer) => fixer.replaceTextRange([débutAnomalie, finAnomalie], valeur),
      });
    }
  };
}

const règle: Rule.RuleModule = {
  meta,
  create(context) {
    return /\.(?:html|md)$/.test(context.filename)
      ? analyserHtml(context, créerVérificateur)
      : analyserSvelte(context, créerVérificateur);
  },
};

export default règle;
