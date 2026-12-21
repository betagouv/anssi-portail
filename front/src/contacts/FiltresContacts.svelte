<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
  import SelectRegion from '@ui/formulaire/SelectRegion.svelte';
  import GroupeFiltres from '@ui/GroupeFiltres.svelte';

  import SelectSecteurContacts from './SelectSecteurContacts.svelte';

  interface Props {
    regionSelectionnee: string;
    secteurSelectionne: string;
  }

  let { regionSelectionnee = $bindable(), secteurSelectionne = $bindable() }: Props = $props();

  const reinitialiseFiltres = () => {
    regionSelectionnee = '';
    secteurSelectionne = '';
  };
</script>

<GroupeFiltres légende="Région et territoire" espacé={false}>
  <SelectRegion
    libelle="Sélectionner une région / un territoire"
    bind:region={regionSelectionnee}
    optionDefautSelectionnable
  />
</GroupeFiltres>
<GroupeFiltres légende="Secteur d’activité" espacé={false}>
  <SelectSecteurContacts libelle="Sélectionner un secteur d’activité" bind:secteur={secteurSelectionne} />
</GroupeFiltres>
<Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres} etire />
