<script lang="ts">
  import type { PageProps } from './$types';
  import TableSanteGuides from './TableSanteGuides.svelte';

  let { data }: PageProps = $props();
</script>

<div id="sante">
  <dsfr-container>
    <h1 class="fr-h2">Santé des guides</h1>

    <h2 class="fr-h3">Documents/images absents</h2>
    <TableSanteGuides guides={data.guidesAvecProbleme} />

    <h2 class="fr-h3">Ok</h2>
    <TableSanteGuides guides={data.guidesEnBonneSante} />
  </dsfr-container>
</div>

<style lang="scss">
  dsfr-container {
    padding-top: 48px;
    padding-bottom: 48px;
  }
</style>
