<script lang="ts">
  import { rechercheParRegion } from '$lib/financements/stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from '$lib/financements/stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from '$lib/financements/stores/rechercheParTypeOrganisation.store';
  import SelectRegion, { type Région } from '$lib/mini-tests/maturite-cyber/SelectRegion.svelte';
  import Bouton from '$lib/ui/Bouton.svelte';

  import ChoixFiltreTypeFinancement from './ChoixFiltreTypeFinancement.svelte';
  import ChoixFiltreTypeOrganisation from './ChoixFiltreTypeOrganisation.svelte';

  interface Props {
    régions: readonly Région[];
    typesOrganisation: string[];
    typesFinancement: string[];
    estConnecte: boolean;
  }

  let { régions, typesOrganisation, typesFinancement, estConnecte }: Props = $props();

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
      {régions}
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
      {#each typesOrganisation as type (type)}
        <li>
          <ChoixFiltreTypeOrganisation valeur={type} libelle={type} />
        </li>
      {/each}
    </ul>
  </fieldset>
{/if}
<fieldset class="filtres financements">
  <legend>Type de financement</legend>
  <ul>
    {#each typesFinancement as type (type)}
      <li>
        <ChoixFiltreTypeFinancement valeur={type} libelle={type} />
      </li>
    {/each}
  </ul>
</fieldset>

<Bouton libelle="Réinitialiser les filtres" etire surClic={reinitialiseFiltres}></Bouton>

<style lang="scss">
  .filtres {
    display: flex;
    flex-direction: column;
  }
</style>
