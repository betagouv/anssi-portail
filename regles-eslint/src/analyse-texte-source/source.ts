import { decodeHTMLStrict } from 'entities';
import type { Rule } from 'eslint';

export interface NœudSource {
  type: string;
  range: [number, number];
  parent?: NœudSource;
}

export type Options = [{ balisesIgnorées?: string[] }?];

export type Contexte = 'html' | 'javascript';

export const BALISES_IGNORÉES_PAR_DÉFAUT = ['code', 'pre', 'kbd', 'samp'];

/** Décode les entités HTML en conservant les plages des caractères source. */
function décoderHtml(source: string, décalage: number) {
  let texte = '';
  const plages: [number, number][] = [];
  for (const correspondance of source.matchAll(/&(?:#x[\da-f]+|#\d+|[a-z][\da-z]*);|[\s\S]/gi)) {
    const brut = correspondance[0];
    const valeur = decodeHTMLStrict(brut);
    const début = décalage + correspondance.index;
    texte += valeur;
    for (let i = 0; i < valeur.length; i++) plages.push([début, début + brut.length]);
  }
  return { texte, plages };
}

/** Associe chaque unité UTF-16 interprétée à sa plage dans la source JavaScript. */
function cartographier(source: string, décalage: number): [number, number][] {
  const plages: [number, number][] = [];
  const unités = /\\(?:u\{[\da-f]+\}|u[\da-f]{4}|x[\da-f]{2}|\r\n|[\s\S])|\r\n|[\s\S]/gi;
  for (const correspondance of source.matchAll(unités)) {
    const brut = correspondance[0];
    if (/^\\(?:\r\n|[\n\r\u2028\u2029])$/.test(brut)) continue;
    const longueur = brut.startsWith('\\u{') && parseInt(brut.slice(3, -1), 16) > 0xffff ? 2 : 1;
    const début = décalage + correspondance.index;
    for (let i = 0; i < longueur; i++) plages.push([début, début + brut.length]);
  }
  return plages;
}

export function cartographierFragment(
  brut: string,
  début: number,
  fin: number,
  contexte: Contexte,
  interprété?: string | null
) {
  const html = contexte === 'html' ? décoderHtml(brut, début) : null;
  const texte = html ? html.texte : interprété;
  if (typeof texte !== 'string') return;
  const plages = html ? html.plages : cartographier(brut, début);
  if (plages.length !== texte.length) return;
  const débutSource = (index: number) => plages[index]?.[0] ?? fin;
  const finSource = (index: number) => plages[index - 1]?.[1] ?? début;
  return { texte, débutSource, finSource };
}

export type FabriqueVérificateur = (
  context: Rule.RuleContext,
  estIgnoré: (nœud: NœudSource) => boolean
) => (
  nœud: NœudSource,
  début?: number,
  fin?: number,
  contexte?: Contexte,
  interprété?: string | null,
  précédéInterpolation?: boolean
) => void;
