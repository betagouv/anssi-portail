<script lang="ts">
  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';
  import type { Activite } from '$lib/nis2-simulateur/metier/Activite.definitions';
  import { listeDescriptionsActivites } from '$lib/nis2-simulateur/metier/ListeDescriptionsActivites';

  interface Props {
    activite: Activite;
  }

  let { activite }: Props = $props();

  const descriptions = $derived(listeDescriptionsActivites[activite]);
</script>

{#each descriptions as { titre, description }, i (i)}
  <dsfr-highlight text="abc" size="sm">
    <b slot="title">{titre}</b>
    <div class="description-msc" slot="text">
      <!-- eslint-disable next-line svelte/no-at-html-tags -->
      {@html aseptiseHtml(description)}
    </div>
  </dsfr-highlight>
{/each}

<style lang="scss">
  .description-msc {
    margin-bottom: 12px;
  }

  dsfr-highlight:last-child {
    margin-bottom: 28px;
  }
</style>
