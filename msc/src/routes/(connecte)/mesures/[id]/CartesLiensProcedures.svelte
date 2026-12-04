<script lang="ts">
  import type { Mesure } from '$msc/parcours-securisation/mesures/mesure';
  import Badge from '$msc/ui/Badge.svelte';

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
      <!-- La carte contient un vrai <button> (actionMarkup="button") : son clic, déclenché aussi au clavier, remonte jusqu'ici. -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <dsfr-card
        hasBadge
        title={tutoriel.titre}
        horizontal
        horizontalProportion="tier"
        size="sm"
        actionMarkup="button"
        onclick={() => selectionneLaProcédure(index)}
      >
        <div slot="badgesgroup" class="badge">
          <Badge libellé="Boite à outils" accent="purple-glycine" />
        </div>
      </dsfr-card>
    {/each}
  </div>
{/if}

<style lang="scss">
  .contenu-section {
    dsfr-card {
      min-height: 0;
      margin-bottom: 1rem;

      .badge {
        margin-bottom: 0.75rem;
      }
    }
  }
</style>
