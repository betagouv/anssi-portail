import { parse, type PreprocessorGroup } from 'svelte/compiler';

const composants = new Set([
  'BandeauPage',
  'FiltresCatalogue',
  'DsfrBadge',
  'DsfrBadgesGroup',
  'DsfrBreadcrumb',
  'DsfrButton',
  'DsfrCard',
  'DsfrCheckbox',
  'DsfrContainer',
  'DsfrFooter',
  'DsfrHeader',
  'DsfrLink',
  'DsfrNavigation',
  'DsfrSearch',
  'DsfrSegmented',
  'DsfrSkipLink',
  'DsfrTag',
  'DsfrTabnav',
  'Reactions',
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

    // Ces deux composants mêlent des slots à des snippets. Hors custom element, Svelte exige des snippets partout.
    if (composant === 'DsfrHeader' || composant === 'DsfrBadge') {
      const props = new Set<string>();
      code = code.replace(
        /<slot(?: name="(\w+)")?>([\s\S]*?)<\/slot>/gu,
        (_, nom: string | undefined, repli: string) => {
          const prop = nom === 'toolLinks' ? 'toolLinksSlot' : (nom ?? 'children');
          props.add(prop);
          return `{#if ${prop}}{@render ${prop}()}{:else}${repli}{/if}`;
        }
      );
      code = code.replace(/let \{([^}]+)\} = \$props\(\)/u, `let { ${[...props].join(', ')},$1} = $props()`);
    }
    return { code };
  },
};
