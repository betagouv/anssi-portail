<script lang="ts">
  import CarrouselTuilesUiKit from '@lab-anssi/ui-kit/composants/carrousel-tuiles/CarrouselTuiles.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    libellé?: string;
    children: Snippet;
  };

  const { libellé, children }: Props = $props();
</script>

<CarrouselTuilesUiKit regionLabel={libellé}>
  {@render children()}
</CarrouselTuilesUiKit>
