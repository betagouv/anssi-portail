<script lang="ts">
  import { Precisions } from '$msc/nis2-simulateur/resultat/PointsAttention.contenus';
  import Accordeon from '$msc/ui/Accordeon.svelte';

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';

  import type { PointsAttentionPrecis } from '../../../../../back/src/metier/nis2-simulateur/Regulation.definitions';

  interface Props {
    precisions: PointsAttentionPrecis[];
  }

  let { precisions }: Props = $props();
</script>

{#if precisions.length !== 0}
  <div class="points-attention">
    <Accordeon id="points-attention-details" libelle="Points d'attention" estOuvert={true}>
      {#each precisions as p, i (i)}
        <h4 class="fr-h6">{Precisions[p].titre}</h4>
        <!-- eslint-disable svelte/no-at-html-tags -->
        <p>{@html aseptiseHtml(Precisions[p].texte)}</p>
      {/each}
    </Accordeon>
  </div>
{/if}

<style lang="scss">
  .points-attention {
    h4 {
      margin-bottom: 0;
      font-size: 1rem;
    }
    p {
      font-size: 0.875rem;
      margin-top: 0;
    }
    :global a {
      display: inline-flex;
    }
  }
</style>
