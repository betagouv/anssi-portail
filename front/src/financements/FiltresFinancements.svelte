<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import SelectRegion from '@ui/formulaire/SelectRegion.svelte';
  import GroupeFiltres from '@ui/GroupeFiltres.svelte';

  import ChoixFiltreTypeFinancement from './ChoixFiltreTypeFinancement.svelte';
  import ChoixFiltreTypeOrganisation from './ChoixFiltreTypeOrganisation.svelte';
  import SqueletteCheckbox from './SqueletteCheckbox.svelte';
  import { financementsFiltre } from './stores/financementsFiltre.store';
  import { rechercheParRegion } from './stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from './stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from './stores/rechercheParTypeOrganisation.store';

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
  <GroupeFiltres légende="Région et territoire" espacé={false}>
    <SelectRegion
      libelle="Sélectionner une région / un territoire"
      bind:region={$rechercheParRegion}
      optionDefautSelectionnable
    />
  </GroupeFiltres>
{/if}
{#if !estConnecte}
  <GroupeFiltres légende="Type d'organisation" espacé={false}>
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
  </GroupeFiltres>
{/if}
<GroupeFiltres légende="Type de financement" espacé={false}>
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
</GroupeFiltres>

<Bouton libelle="Réinitialiser les filtres" etire surClic={reinitialiseFiltres}></Bouton>

<style>
  ul {
    display: grid;
    list-style: none;
    padding: 0;
    margin: 0;
    gap: 1rem;
  }
</style>
