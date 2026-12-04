<script lang="ts">
  import { niveauxMaturite } from '$msc/niveaux-maturite/NiveauxMaturite.donnees';
  import { récupèreStatistiquesMSC, type Statistiques } from '$msc/passerelles/statistiquesMSC';
  import GraphiqueAnneau from '$msc/test-maturite/GraphiqueAnneau.svelte';
  import LegendeLigne from '$msc/test-maturite/LegendeLigne.svelte';
  import { pourcentagesSerie, type Serie } from '$msc/test-maturite/Serie';
  import { onMount } from 'svelte';

  let serie: Serie = $state([]);

  onMount(async () => {
    const reponse: Statistiques = await récupèreStatistiquesMSC();
    const testParNiveau = reponse.testsMaturite.parNiveau;
    const serieConstruite: Serie = [];
    for (const [idNiveau, valeur] of Object.entries(testParNiveau)) {
      const libelle = niveauxMaturite.find((niveau) => niveau.id === idNiveau)!.label;
      serieConstruite.push({ libelle, valeur });
    }
    serie = serieConstruite;
  });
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
