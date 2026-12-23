<script lang="ts">
  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';
  import MiseEnExergue from '@ui/MiseEnExergue.svelte';

  import type { Activite } from '../../../../../back/src/metier/nis2-simulateur/Activite.definitions';
  import { listeDescriptionsActivites } from '../../../../../back/src/metier/nis2-simulateur/ListeDescriptionsActivites';

  interface Props {
    activite: Activite;
  }

  let { activite }: Props = $props();

  const descriptions = $derived(listeDescriptionsActivites[activite]);
</script>

{#each descriptions as { titre: libellé, description }, i (i)}
  <div class="description-activite">
    <MiseEnExergue taille="sm">
      {#snippet titre()}
        <b>{libellé}</b>
      {/snippet}
      <div class="description-msc">
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        {@html aseptiseHtml(description)}
      </div>
    </MiseEnExergue>
  </div>
{/each}

<style lang="scss">
  .description-msc {
    margin-bottom: 12px;
  }

  .description-activite:last-child {
    margin-bottom: 28px;
  }
</style>
