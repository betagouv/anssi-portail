<script lang="ts">
  import axios from 'axios';
  import { onMount, untrack } from 'svelte';

  import CarteItem from '../CarteItem.svelte';
  import type { GuideInitial } from '../donneesCatalogue';
  import type { Guide } from '../Guide.types';
  import { guidePourCarteItem } from './guide';
  import SqueletteCarteGuide from './SqueletteCarteGuide.svelte';

  interface Props {
    guide: Guide;
    guidesInitiaux?: GuideInitial[];
  }

  let { guide, guidesInitiaux }: Props = $props();

  let chargement = $state(false);
  let guideDeMemesCollections: Guide[] = $state(untrack(() => guidesInitiaux?.map(guidePourCarteItem) ?? []));
  onMount(async () => {
    if (guidesInitiaux) return;
    try {
      chargement = true;
      const reponse = await axios.get<GuideInitial[]>(`/api${guide.id}/memes-collections`);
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
  @use '../../../../assets/styles/responsive.scss' as *;

  .grille-cartes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(273px, 1fr));
    gap: 24px;
  }
</style>
