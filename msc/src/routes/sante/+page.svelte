<script lang="ts">
  import type { PageProps } from './$types';
  import TableSanteGuides from './TableSanteGuides.svelte';

  let { data }: PageProps = $props();
</script>

<div id="sante">
  <dsfr-container>
    <h2>Santé des guides</h2>

    <h3>Documents/images absents</h3>
    <TableSanteGuides guides={data.guidesAvecProbleme} />

    <h3>Ok</h3>
    <TableSanteGuides guides={data.guidesEnBonneSante} />
  </dsfr-container>
</div>

<style lang="scss">
  dsfr-container {
    padding-top: 48px;
    padding-bottom: 48px;
  }
</style>
