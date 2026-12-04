<script lang="ts">
  import CarteItem from '$msc/catalogue/CarteItem.svelte';
  import type { Guide } from '$msc/catalogue/Guide.types';
  import { guidePourCarteItem } from '$msc/catalogue/guides/guide';
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import SqueletteCarteGuide from './SqueletteCarteGuide.svelte';

  interface Props {
    guide: Guide;
  }

  let { guide }: Props = $props();

  let chargement = $state(false);
  let guideDeMemesCollections: Guide[] = $state([]);
  onMount(async () => {
    try {
      chargement = true;
      const reponse = await axios.get<Guide[]>(`/api${guide.id}/memes-collections`);
      guideDeMemesCollections = reponse.data.map(guidePourCarteItem);
    } finally {
      chargement = false;
    }
  });
</script>

<div class="grille-cartes">
  {#if chargement}
    <SqueletteCarteGuide />
    <SqueletteCarteGuide />
    <SqueletteCarteGuide />
  {:else}
    {#each guideDeMemesCollections as guide (guide.id)}
      <CarteItem item={guide} />
    {/each}
  {/if}
</div>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive.scss' as *;

  .grille-cartes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(273px, 1fr));
    gap: 24px;
  }
</style>
