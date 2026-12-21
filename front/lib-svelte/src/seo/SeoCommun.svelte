<script lang="ts">
  import SeoPage from './SeoPage.svelte';
  import SeoSite from './SeoSite.svelte';

  const { avecDonnéesSite }: { avecDonnéesSite: boolean } = $props();
</script>

{#if avecDonnéesSite}
  <SeoSite />
{/if}
<SeoPage />
