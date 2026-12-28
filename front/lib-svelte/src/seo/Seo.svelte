<script lang="ts">
  import { getContext } from 'svelte';

  import {
    construitPage,
    sérialiseScriptsJsonLd,
    texte,
    titreAvecNomDuSite,
    urlAbsolue,
    type MétadonnéesSeo,
    type PropriétésSeo,
  } from './donneesStructurees';

  const { titre, description, cheminCanonique, variantesLinguistiques, donnéesStructurées }: PropriétésSeo = $props();
  const contexte = getContext<MétadonnéesSeo | undefined>('seo');
  const location = getContext<URL | undefined>('location');
  const urlCanonique = $derived(cheminCanonique ? urlAbsolue(cheminCanonique, contexte?.url ?? location) : undefined);
  const titreComplet = $derived(titre ? titreAvecNomDuSite(texte(titre)) : undefined);
  const descriptionSeo = $derived(description ? texte(description) : undefined);
  const métadonnées = $derived(
    contexte
      ? {
          ...contexte,
          url: urlCanonique ? new URL(urlCanonique) : contexte.url,
          titre: titre ? texte(titre) : contexte.titre,
          description: descriptionSeo ?? contexte.description,
        }
      : undefined
  );
  const définition = $derived(métadonnées ? donnéesStructurées(métadonnées) : undefined);
  const données = $derived(métadonnées && définition ? construitPage(métadonnées, définition) : []);
  const scriptsJsonLd = $derived(sérialiseScriptsJsonLd(données));
</script>

<svelte:head>
  {#if urlCanonique}
    <link rel="canonical" href={urlCanonique} />
    <meta property="og:url" content={urlCanonique} />
  {/if}
  {#each Object.entries(variantesLinguistiques ?? {}) as [langue, chemin] (langue)}
    {const href = $derived(urlAbsolue(chemin, contexte?.url ?? location))}
    {#if href}
      <link rel="alternate" hreflang={langue} {href} />
    {/if}
  {/each}
  {#if titreComplet}
    <title>{titreComplet}</title>
    <meta property="og:title" content={titreComplet} />
    <meta name="twitter:title" content={titreComplet} />
  {/if}
  {#if descriptionSeo}
    <meta name="description" content={descriptionSeo} />
    <meta property="og:description" content={descriptionSeo} />
    <meta name="twitter:description" content={descriptionSeo} />
  {/if}
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html scriptsJsonLd}
</svelte:head>
