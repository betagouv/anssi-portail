<script lang="ts">
  import { getContext } from 'svelte';

  import { urlAbsolue, type MétadonnéesSeo } from './donneesStructurees';

  const métadonnées = getContext<MétadonnéesSeo | undefined>('seo');
  const image = métadonnées && urlAbsolue(métadonnées.image || '/assets/images/logo-anssi.png', métadonnées.url);
</script>

<svelte:head>
  {#if métadonnées}
    <title>{métadonnées.titre}</title>
    <link rel="canonical" href={métadonnées.url.href} />
    <meta name="description" content={métadonnées.description ?? ''} />
    {#if métadonnées.noindex || métadonnées.environnement !== 'production'}
      <meta name="robots" content="noindex, nofollow" />
    {/if}
    {#if métadonnées.verificationGoogle}
      <meta name="google-site-verification" content={métadonnées.verificationGoogle} />
    {/if}
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="MesServicesCyber" />
    <meta property="og:title" content={métadonnées.titre} />
    <meta property="og:description" content={métadonnées.description ?? ''} />
    <meta property="og:url" content={métadonnées.url.href} />
    <meta property="og:image" content={image} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={métadonnées.titre} />
    <meta name="twitter:description" content={métadonnées.description ?? ''} />
    <meta name="twitter:image" content={image} />
  {/if}
</svelte:head>
