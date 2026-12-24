<script lang="ts">
  import Badge from '@ui/Badge.svelte';
  import Carte from '@ui/Carte.svelte';

  import type { Mesure } from './mesure';

  const { mesure, surSélectionProcédure }: { mesure: Mesure; surSélectionProcédure: () => void } = $props();
  const aDesProcédures: boolean = $derived(mesure.procédures.length > 0);
  const aDesLiens: boolean = $derived(mesure.liens?.length > 0);

  const selectionneLaProcédure = (index: number) => {
    surSélectionProcédure();
    const procédure = mesure.procédures.at(index);
    window._paq?.push([
      'trackEvent',
      'Parcours sécurisation',
      `Ouverture procédure ${mesure.id}`,
      procédure?.titre ?? '',
    ]);
  };
</script>

{#if aDesProcédures || aDesLiens}
  <div class="contenu-section">
    {#each mesure.procédures as tutoriel, index (index)}
      <Carte
        titre={tutoriel.titre}
        horizontal
        proportionHorizontale="tier"
        taille="sm"
        surClic={() => selectionneLaProcédure(index)}
      >
        {#snippet badges()}
          <div class="badge">
            <Badge libellé="Boite à outils" accent="purple-glycine" />
          </div>
        {/snippet}
      </Carte>
    {/each}
  </div>
{/if}

<style lang="scss">
  .contenu-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding-bottom: 1rem;

    .badge {
      margin-bottom: 0.75rem;
    }
  }
</style>
