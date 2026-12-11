<script lang="ts">
  import SelectRegion, { type Région } from '$lib/mini-tests/maturite-cyber/SelectRegion.svelte';
  import Bouton from '$lib/ui/Bouton.svelte';

  import SelectSecteurContacts from './SelectSecteurContacts.svelte';

  interface Props {
    régions: readonly Région[];
    regionSelectionnee: string;
    secteurSelectionne: string;
  }

  let { régions, regionSelectionnee = $bindable(), secteurSelectionne = $bindable() }: Props = $props();

  const reinitialiseFiltres = () => {
    regionSelectionnee = '';
    secteurSelectionne = '';
  };
</script>

<fieldset class="filtres regions">
  <legend>Région et territoire</legend>
  <SelectRegion
    {régions}
    libelle="Sélectionner une région / un territoire"
    bind:region={regionSelectionnee}
    optionDefautSelectionnable
  />
</fieldset>
<fieldset class="filtres secteurs">
  <legend>Secteur d’activité</legend>
  <SelectSecteurContacts libelle="Sélectionner un secteur d’activité" bind:secteur={secteurSelectionne} />
</fieldset>
<Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} etire />

<style lang="scss">
  .filtres {
    display: flex;
    flex-direction: column;
  }
</style>
