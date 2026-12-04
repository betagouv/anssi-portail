<script lang="ts">
  import type { Snippet } from 'svelte';

  import ContenuEditorial from './ContenuEditorial.svelte';

  const { titre, sousTitre = '', children }: { titre: string; sousTitre?: string; children: Snippet } = $props();
</script>

<lab-anssi-bandeau-page description={sousTitre} simple {titre} inverse>
  <h1 slot="seo">{titre}</h1>
  <p slot="seo">{sousTitre}</p>
</lab-anssi-bandeau-page>
<ContenuEditorial>{@render children()}</ContenuEditorial>
