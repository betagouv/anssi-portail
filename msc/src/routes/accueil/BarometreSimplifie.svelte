<script lang="ts">
  import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import type { Statistiques } from '$lib/passerelles/statistiquesMSC';
  import GraphiqueAnneau from '$lib/ui/graphiques/GraphiqueAnneau.svelte';
  import LegendeLigne from '$lib/ui/graphiques/LegendeLigne.svelte';
  import { pourcentagesSerie } from '$lib/ui/graphiques/Serie';

  let { parNiveau }: { parNiveau: Statistiques['testsMaturite']['parNiveau'] } = $props();
  const serie = $derived(niveauxMaturite.map(({ label, id }) => ({ libelle: label, valeur: parNiveau[id] })));
  const pourcentages = $derived(pourcentagesSerie(serie));
</script>

<div class="barometre-simplifie">
  <GraphiqueAnneau {serie} nomDeLaDonnee="tests réalisés" />
  <div class="legende" role="list">
    {#each serie as element, index (index)}
      <LegendeLigne
        actif={false}
        {index}
        libelle={element.libelle}
        valeur={undefined}
        pourcentage={pourcentages[index]}
        affichePourcentages={false}
      />
    {/each}
  </div>
</div>

<style lang="scss">
  .barometre-simplifie {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    .legende {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 16px;
    }
  }
</style>
