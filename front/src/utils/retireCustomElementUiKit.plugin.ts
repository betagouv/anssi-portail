import * as Vite from 'vite';

const CHEMIN_UI_KIT = '/@lab-anssi/ui-kit/';
const DÉBUT_OPTIONS = '<svelte:options';

const estComposantUiKit = (id: string, filtre?: RegExp): boolean => {
  const chemin = Vite.normalizePath(id).split('?')[0];
  return chemin.includes(CHEMIN_UI_KIT) && chemin.endsWith('.svelte') && (!filtre || filtre.test(chemin));
};

const trouveFinDesOptions = (code: string, début: number): number => {
  let profondeur = 0;
  for (let i = début + DÉBUT_OPTIONS.length; i < code.length; i++) {
    if (code[i] === '{') profondeur++;
    else if (code[i] === '}') profondeur--;
    else if (profondeur === 0 && code.startsWith('/>', i)) return i + 2;
  }
  throw new Error('Impossible de retirer <svelte:options> : balise non fermée');
};

const retireOptionsCustomElement = (code: string): string => {
  const début = code.indexOf(DÉBUT_OPTIONS);
  if (début === -1) return code;

  const fin = trouveFinDesOptions(code, début);
  const options = code.slice(début, fin);
  if (!/\bcustomElement\s*=/.test(options)) return code;

  return neutraliseHost(code.slice(0, début) + code.slice(fin));
};

// `$host()` n'est valide que dans un custom element. En SSR il n'y a pas d'hôte : `setThemeable` ignore une valeur vide,
// et les autres usages (`?.dispatchEvent`, `$effect`) sont soit optionnels, soit exécutés côté client uniquement.
const neutraliseHost = (code: string): string => code.replaceAll('$host()', 'undefined');

const REGEX_SLOT = /<slot(?:\s+name="([^"]+)")?\s*(?:\/>|>([\s\S]*?)<\/slot>)/g;
const REGEX_DÉCLARATION_PROPS = /(let\s*\{)([^}]*\}\s*=\s*\$props\(\))/;

/**
 * Svelte refuse de mélanger `<slot>` et `{@render}` hors custom element.
 * Chaque `<slot name="x">repli</slot>` devient `{#if x}{@render x()}{:else}repli{/if}`
 * (`children` pour le slot par défaut), et la prop correspondante est ajoutée au `$props()`.
 */
const convertitSlotsEnSnippets = (code: string, avertir: (message: string) => void = () => {}): string => {
  if (!code.includes('<slot') || !/\{@render\s|\{#snippet\s/.test(code)) return code;

  const déclaration = code.match(REGEX_DÉCLARATION_PROPS);
  if (!déclaration) {
    throw new Error('Impossible de convertir les <slot> : déclaration `let { … } = $props()` introuvable');
  }
  const propsExistantes = déclaration[1] + déclaration[2];

  const propsAjoutées = new Set<string>();
  const codeConverti = code.replace(REGEX_SLOT, (_slot, nom: string | undefined, repli: string | undefined) => {
    const slot = nom ?? 'children';
    // Le nom du slot doit devenir un identifiant valide, qui ne masque pas une prop existante (ex. `titre`).
    const identifiant = slot.replace(/-(\w)/g, (_, lettre: string) => lettre.toUpperCase());
    const enConflit = new RegExp(`[{,]\\s*${identifiant}\\b`).test(propsExistantes);
    const prop = enConflit ? `${identifiant}Slot` : identifiant;
    if (prop !== slot) avertir(`le slot "${slot}" devient la prop "${prop}"`);
    propsAjoutées.add(prop);
    return `{#if ${prop}}{@render ${prop}()}{:else}${repli ?? ''}{/if}`;
  });

  if (propsAjoutées.size === 0) return code;
  return codeConverti.replace(REGEX_DÉCLARATION_PROPS, `$1 ${[...propsAjoutées].join(', ')},$2`);
};

/**
 * Les composants de `@lab-anssi/ui-kit` déclarent `<svelte:options customElement={…} />`.
 * Svelte les compile alors en custom elements, et en SSR il n'injecte pas leur CSS (le CSS est prévu pour le shadow root).
 * On retire cette déclaration pour les compiler comme des composants Svelte classiques,
 * en convertissant leurs `<slot>` en snippets quand ils les mélangent avec `{@render}`.
 * Les appels à `$host()` sont remplacés par `undefined`.
 * À placer avant le plugin `svelte()`.
 */
export const retireCustomElementUiKit = (filtre?: RegExp): Vite.Plugin => ({
  name: 'retire-custom-element-ui-kit',
  enforce: 'pre',

  transform(code, id) {
    if (!estComposantUiKit(id, filtre)) return;

    const codeSansOptions = retireOptionsCustomElement(code);
    if (codeSansOptions === code) return;
    const codeFinal = convertitSlotsEnSnippets(codeSansOptions, (message) => this.warn(`${id} : ${message}`));

    return { code: codeFinal, map: null };
  },
});
