import type { Rule } from 'eslint';

import { analyserHtml } from './analyse-texte-source/html.js';
import { cartographierFragment, type Contexte, type NœudSource } from './analyse-texte-source/source.js';
import { analyserSvelte } from './analyse-texte-source/svelte.js';

interface Nœud extends NœudSource {
  parent?: Nœud;
  name?: string | { name: string };
  key?: { name?: string; value?: string };
}

const attributsTechniques =
  /^(?:data-|on|aria-(?!(?:label|description|roledescription|valuetext|braillelabel|brailleroledescription)$)|(?:id|class|style|for|href|src(?:set)?|name|value|role|slot|action|formaction|download|rel|target|key|slug|url|uri|chemin(?:partagé)?|sujetmail)$)/iu;
const motsCyber =
  /(?<![\p{L}\p{M}\p{N}\p{Pc}])(cyber)(attaques?|s(?:é|e\u0301)curit(?:é|e\u0301)s?|menaces?|harc(?:è|e\u0300)lements?|d(?:é|e\u0301)fenses?|criminel(?:le)?s?|espaces?|malveillances?)(?![\p{L}\p{M}\p{N}\p{Pc}])/giu;
const fragmentsTechniques =
  /(?:[a-z][\w+.-]*:\/\/|www\.|(?:\.\.?\/|\/)(?=[\p{L}\p{N}]))[^\s<>"']+|[\p{L}\p{N}_%+.-]+@[\p{L}\p{N}.-]+|[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.[a-z]{2,}(?=\b)|<!--[\s\S]*?-->|<\/?[a-z](?:[^<>"']|"[^"]*"|'[^']*')*>/giu;

function estTexteDuTemplate(nœud: Nœud) {
  for (let courant: Nœud | undefined = nœud; courant; courant = courant.parent) {
    if (courant.type === 'Attribute' || courant.type === 'SvelteAttribute') {
      const nom = courant.key?.value ?? courant.key?.name ?? '';
      if (attributsTechniques.test(nom)) return false;
    }
    const nom = typeof courant.name === 'string' ? courant.name : courant.name?.name;
    if (nom && /^(?:head|svelte:head|title)$/i.test(nom)) return false;
  }
  return true;
}

function créerVérificateur(context: Rule.RuleContext, estIgnoré: (nœud: NœudSource) => boolean) {
  return (
    nœud: NœudSource,
    début = nœud.range[0],
    fin = nœud.range[1],
    format: Contexte = 'html',
    interprété?: string | null
  ) => {
    if (estIgnoré(nœud)) return;
    const source = context.sourceCode;
    const fragment = cartographierFragment(source.text.slice(début, fin), début, fin, format, interprété);
    if (!fragment) return;
    const { texte, débutSource, finSource } = fragment;
    const protégés = [...texte.matchAll(fragmentsTechniques)];
    const césure = format === 'html' ? '&shy;' : '\\u00AD';

    for (const mot of texte.matchAll(motsCyber)) {
      const position = mot.index + mot[1]!.length;
      if (protégés.some(({ index, 0: fragment }) => position > index && position < index + fragment.length)) continue;
      const insertion = finSource(position);
      if (insertion !== débutSource(position)) continue;

      context.report({
        loc: {
          start: source.getLocFromIndex(débutSource(mot.index)),
          end: source.getLocFromIndex(finSource(mot.index + mot[0].length)),
        },
        messageId: 'ajouterCésure',
        data: { mot: mot[0], césure },
        fix: (fixer) => fixer.insertTextAfterRange([début, insertion], césure),
      });
    }
  };
}

function analyserTemplate(context: Rule.RuleContext, svelte: boolean) {
  const analyser = svelte ? analyserSvelte : analyserHtml;
  return analyser(context, (contexte, ignoré) =>
    créerVérificateur(contexte, (nœud) => ignoré(nœud) || !estTexteDuTemplate(nœud))
  );
}

const règle: Rule.RuleModule = {
  meta: {
    type: 'layout',
    fixable: 'code',
    schema: [],
    messages: { ajouterCésure: 'Insérer {{césure}} après « cyber » dans « {{mot}} ».' },
  },
  create(context) {
    if (/\.(?:html|md)$/.test(context.filename)) return analyserTemplate(context, false);
    if (context.filename.endsWith('.svelte')) return analyserTemplate(context, true);
    return {};
  },
};

export default règle;
