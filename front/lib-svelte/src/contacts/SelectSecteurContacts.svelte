<script lang="ts">
  import type { CodeSecteurContact } from '@anssi-portail/contacts-sectoriels';

  import type { Option } from '@ui/formulaire/SelecteurSimple';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';

  type Props = {
    id?: string;
    libelle: string;
    secteur: string;
  };

  let { id = undefined, libelle, secteur = $bindable() }: Props = $props();

  const toutesLesOptions: Record<CodeSecteurContact, string> = {
    aviation: 'Aviation',
    defense: 'Défense',
    sante: 'Santé',
    maritime: 'Maritime',
    'enseignement-recherche': 'Enseignement, recherche',
    social: 'Social',
  };

  const options: Option[] = Object.entries(toutesLesOptions).map(([clef, valeur]) => ({
    valeur: clef,
    libelle: valeur,
  }));
</script>

<SelecteurSimple {id} {libelle} {options} bind:valeurSelectionnee={secteur} optionDefautSelectionnable />
