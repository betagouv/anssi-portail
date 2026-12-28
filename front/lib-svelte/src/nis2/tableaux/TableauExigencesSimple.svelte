<script lang="ts">
  import Tableau from '@ui/Tableau.svelte';

  import { type Exigence, type ExigenceNis2 } from '../exigence.type';
  import { exigencesFiltrees } from '../stores/exigencesFiltrees.store';
  import AucunResultat from './AucunResultat.svelte';
  import CelluleExigenceNis2 from './CelluleExigenceNis2.svelte';

  interface Props {
    exigences: Exigence[];
    chargement?: boolean;
  }

  let { exigences, chargement = false }: Props = $props();

  const estUneExigenceNis2 = (exigence: Exigence): exigence is ExigenceNis2 =>
    !!(exigence as ExigenceNis2).entitesCible;
</script>

{#snippet cellule(exigence: Exigence)}
  {#if estUneExigenceNis2(exigence)}
    <CelluleExigenceNis2 {exigence} />
  {/if}
{/snippet}

{#if exigences.length > 0 || chargement}
  <div class={{ chargement }}>
    <Tableau
      id="table-nis2"
      titre="Exigences NIS&nbsp;2"
      multiligne
      colonnes={[{ clé: 'exigence', libellé: 'Exigence applicable à NIS 2', contenu: cellule }]}
      lignes={exigences}
    />
  </div>
{:else if $exigencesFiltrees.filtresActifs}
  <AucunResultat />
{/if}

<style lang="scss">
  .chargement {
    opacity: 0.25;
  }
</style>
