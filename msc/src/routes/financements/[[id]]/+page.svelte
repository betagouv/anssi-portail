<script lang="ts">
  import type { PageProps } from './$types';
  import DetailsFinancement from './DetailsFinancement.svelte';
  import ListeDesFinancements from './ListeDesFinancements.svelte';

  const { data }: PageProps = $props();
</script>

<div id="financements">
  {#if data.financementInitial}
    {#key data.financementInitial.id}
      <DetailsFinancement financement={data.financementInitial} />
    {/key}
  {:else}
    <ListeDesFinancements financements={data.financements} régions={data.régions} />
  {/if}
</div>
