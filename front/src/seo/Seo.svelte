<script lang="ts">
  import { getContext, untrack } from 'svelte';

  import {
    construitPage,
    sérialiseScriptsJsonLd,
    texte,
    urlAbsolue,
    type MétadonnéesSeo,
    type PropriétésSeo,
  } from './donneesStructurees';

  const { titre, description, cheminCanonique, variantesLinguistiques, donnéesStructurées }: PropriétésSeo = $props();
  const métadonnées = getContext<MétadonnéesSeo>('seo');
  untrack(() => {
    const canonique = urlAbsolue(cheminCanonique, métadonnées.url);
    if (canonique) métadonnées.url = new URL(canonique);
    if (titre) métadonnées.titre = texte(titre);
    if (description) métadonnées.description = texte(description);
  });
  const définition = $derived(donnéesStructurées(métadonnées));
  const scriptsJsonLd = $derived(sérialiseScriptsJsonLd(définition ? construitPage(métadonnées, définition) : []));
</script>

<svelte:head>
  {#each Object.entries(variantesLinguistiques ?? {}) as [langue, chemin] (langue)}
    {const href = $derived(urlAbsolue(chemin, métadonnées.url))}
    {#if href}
      <link rel="alternate" hreflang={langue} {href} />
    {/if}
  {/each}
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html scriptsJsonLd}
</svelte:head>
