<script lang="ts">
  import CarteItem from '$lib/catalogue/CarteItem.svelte';
  import type { ItemCyber } from '$lib/catalogue/Catalogue.types.js';
  import type { Guide } from '$lib/catalogue/Guide.types';

  interface Props {
    itemsEnFavori?: (ItemCyber | Guide)[];
    avecBoutonFavori: boolean;
  }

  let { itemsEnFavori = [], avecBoutonFavori }: Props = $props();
</script>

<div class="grille">
  {#each itemsEnFavori as itemCyber (itemCyber.id)}
    <CarteItem item={itemCyber} {avecBoutonFavori} baliseTitre="h2" />
  {/each}
</div>

<style>
  .grille {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(282px, 1fr));
    width: 100%;
    box-sizing: border-box;
    gap: 24px;
    align-content: flex-start;
  }
</style>
