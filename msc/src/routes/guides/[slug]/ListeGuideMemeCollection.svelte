<script lang="ts">
  import CarteItem from '$lib/catalogue/CarteItem.svelte';
  import type { Guide } from '$lib/catalogue/Guide.types';

  let { guides }: { guides: Guide[] } = $props();
</script>

<div class="grille-cartes">
  {#each guides as guide (guide.id)}
    <CarteItem item={guide} />
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/responsive.scss' as *;

  .grille-cartes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(273px, 1fr));
    gap: 24px;
  }
</style>
