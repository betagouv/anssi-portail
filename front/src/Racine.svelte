<script lang="ts">
  import type { Component } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import SeoPage from '@seo/SeoPage.svelte';
  import SeoSite from '@seo/SeoSite.svelte';

  import LayoutDefaut from './layouts/LayoutDefaut.svelte';
  import type { Page } from './page';

  const {
    page,
    Contenu,
    données,
    utilisateurConnecté,
  }: { page: Page; Contenu: Component; données: Record<string, unknown>; utilisateurConnecté: boolean } = $props();
</script>

{#if estServeur}<SeoSite />{/if}
<LayoutDefaut layout={page.layout} {utilisateurConnecté}>
  <div id={page.id}>
    <Contenu {...données} />
  </div>
</LayoutDefaut>
{#if estServeur}<SeoPage />{/if}
