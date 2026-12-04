<script lang="ts">
  import SqueletteCheckbox from '$lib/financements/SqueletteCheckbox.svelte';
  import { financementsFiltre } from '$lib/financements/stores/financementsFiltre.store';
  import { rechercheParRegion } from '$lib/financements/stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from '$lib/financements/stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from '$lib/financements/stores/rechercheParTypeOrganisation.store';
  import SelectRegion from '$lib/test-maturite/SelectRegion.svelte';
  import Bouton from '$lib/ui/Bouton.svelte';

  import ChoixFiltreTypeFinancement from './ChoixFiltreTypeFinancement.svelte';
  import ChoixFiltreTypeOrganisation from './ChoixFiltreTypeOrganisation.svelte';

  interface Props {
    chargement: boolean;
    estConnecte: boolean;
  }

  let { chargement, estConnecte }: Props = $props();

  const reinitialiseFiltres = () => {
    rechercheParRegion.reinitialise();
    rechercheParTypeOrganisation.reinitialise();
    rechercheParTypeFinancement.reinitialise();
  };
</script>

{#if !estConnecte}
  <fieldset class="filtres regions">
    <legend>Région et territoire</legend>
    <SelectRegion
      libelle="Sélectionner une région / un territoire"
      bind:region={$rechercheParRegion}
      optionDefautSelectionnable
    />
  </fieldset>
{/if}
{#if !estConnecte}
  <fieldset class="filtres organisations">
    <legend>Type d'organisation</legend>
    <ul>
      {#if chargement}
        <SqueletteCheckbox />
        <SqueletteCheckbox />
        <SqueletteCheckbox />
        <SqueletteCheckbox />
      {:else}
        {#each $financementsFiltre.typesOrganisation as type (type)}
          <li>
            <ChoixFiltreTypeOrganisation valeur={type} libelle={type} />
          </li>
        {/each}
      {/if}
    </ul>
  </fieldset>
{/if}
<fieldset class="filtres financements">
  <legend>Type de financement</legend>
  <ul>
    {#if chargement}
      <SqueletteCheckbox />
      <SqueletteCheckbox />
      <SqueletteCheckbox />
      <SqueletteCheckbox />
    {:else}
      {#each $financementsFiltre.typesFinancement as type (type)}
        <li>
          <ChoixFiltreTypeFinancement valeur={type} libelle={type} />
        </li>
      {/each}
    {/if}
  </ul>
</fieldset>

<Bouton libelle="Réinitialiser les filtres" etire surClic={reinitialiseFiltres}></Bouton>

<style lang="scss">
  .filtres {
    display: flex;
    flex-direction: column;
  }
</style>
