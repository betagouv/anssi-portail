import { parse, type PreprocessorGroup } from 'svelte/compiler';

const composants = new Set([
  'DsfrButton',
  'DsfrFooter',
  'DsfrHeader',
  'DsfrLink',
  'DsfrNavigation',
  'DsfrSearch',
  'DsfrSkipLink',
]);

// Ces composants sont rendus dans le DOM de la page. SvelteKit doit pouvoir extraire leur CSS pour le SSR.
export const kitUiPourLeSsr: PreprocessorGroup = {
  name: 'kit-ui-ssr',
  markup({ content, filename }) {
    const composant = filename?.match(/\/@lab-anssi\/ui-kit\/dist\/(?:dsfr|composants)\/(\w+)\.svelte$/u)?.[1];
    if (!composant || !composants.has(composant)) return;
    const { options } = parse(content, { modern: true });
    if (!options?.customElement) return;
    let code = (content.slice(0, options.start) + content.slice(options.end)).replaceAll('$host()', 'undefined');

    // Hors custom element, Svelte interdit de mélanger les slots du header et ses snippets de repli.
    if (composant === 'DsfrHeader') {
      const props: string[] = [];
      code = code.replace(/<slot name="(\w+)">([\s\S]*?)<\/slot>/gu, (_, nom: string, repli: string) => {
        const prop = nom === 'toolLinks' ? 'toolLinksSlot' : nom;
        if (!props.includes(prop)) props.push(prop);
        return `{#if ${prop}}{@render ${prop}()}{:else}${repli}{/if}`;
      });
      code = code.replace(/let \{([^}]+)\} = \$props\(\)/u, `let { ${props.join(', ')},$1} = $props()`);
    }
    return { code };
  },
};
