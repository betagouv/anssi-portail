<script lang="ts">
  import DetailsFinancement from './DetailsFinancement.svelte';
  import type { Financement } from './financement';
  import ListeDesFinancements from './ListeDesFinancements.svelte';

  type Props = {
    idFinancement?: number;
    financementInitial?: Financement;
    financementsInitiaux?: Financement[];
  };

  const { idFinancement, financementInitial, financementsInitiaux }: Props = $props();
</script>

{#if idFinancement !== undefined || financementInitial}
  <DetailsFinancement {financementInitial} {idFinancement} />
{:else}
  <ListeDesFinancements {financementsInitiaux} />
{/if}
