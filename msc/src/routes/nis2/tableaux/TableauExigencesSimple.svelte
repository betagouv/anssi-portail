<script lang="ts">
  import { type Exigence, type ExigenceNis2 } from '$msc/nis2/exigence.type';
  import { exigencesFiltrees } from '$msc/nis2/stores/exigencesFiltrees.store';
  import CelluleExigenceNis2 from '$msc/nis2/tableaux/CelluleExigenceNis2.svelte';

  import { enPropriétéWebC } from '@plateforme/webComponent';

  import AucunResultat from './AucunResultat.svelte';

  interface Props {
    exigences: Exigence[];
    chargement?: boolean;
  }

  let { exigences, chargement = false }: Props = $props();

  const estUneExigenceNis2 = (exigence: Exigence): exigence is ExigenceNis2 =>
    !!(exigence as ExigenceNis2).entitesCible;
</script>

{#if exigences.length > 0 || chargement}
  <dsfr-table
    class:chargement
    id="table-nis2"
    caption="Exigences NIS&nbsp;2"
    noCaption
    multiline
    rich
    columns={enPropriétéWebC([
      {
        key: 'exigence',
        label: 'Exigence applicable à NIS 2',
        multiline: true,
      },
    ])}
    rows={enPropriétéWebC(exigences)}
  >
    {#each exigences as exigence, i (exigence.reference)}
      <div slot={`cell:exigence:${i}`}>
        {#if estUneExigenceNis2(exigence)}
          <CelluleExigenceNis2 {exigence} />
        {/if}
      </div>
    {/each}
  </dsfr-table>
{:else if $exigencesFiltrees.filtresActifs}
  <AucunResultat />
{/if}

<style lang="scss">
  dsfr-table.chargement {
    opacity: 0.25;
  }
</style>
