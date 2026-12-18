<script lang="ts">
  import { getContext } from 'svelte';

  import { construitPage, type DéfinitionSeo, type MétadonnéesSeo } from './donneesStructurees';

  const { définit }: { définit: DéfinitionSeo } = $props();
  const métadonnées = getContext<MétadonnéesSeo | undefined>('seo');
  const définition = $derived(métadonnées ? définit(métadonnées) : undefined);
  const données = $derived(métadonnées && définition ? construitPage(métadonnées, définition) : []);
  const scriptsJsonLd = $derived(
    données
      .map((donnée) => {
        const json = JSON.stringify({ '@context': 'https://schema.org', ...donnée }).replaceAll('<', '\\u003c');
        return '<script type="application/ld+json">' + json + '<\/script>';
      })
      .join('\n')
  );
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html scriptsJsonLd}
</svelte:head>
