<script lang="ts">
  import LegendeLigne from '@graphiques/LegendeLigne.svelte';
  import { pourcentagesSerie, type Serie } from '@graphiques/Serie';

  interface Props {
    serie: Serie;
    actif?: string;
  }

  let { serie, actif }: Props = $props();

  const pourcentages = $derived(pourcentagesSerie(serie));
</script>

<div class="legende" role="list">
  {#each pourcentages as pourcentage, index (index)}
    {const element = $derived(serie[index])}
    <LegendeLigne
      actif={actif === element.libelle}
      {index}
      libelle={element.libelle}
      valeur={element.valeur}
      {pourcentage}
    />
  {/each}
</div>

<style lang="scss">
  .legende {
    width: 242px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
</style>
