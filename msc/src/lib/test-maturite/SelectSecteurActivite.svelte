<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import type { Option } from '$lib/ui/SelecteurSimple';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

  type SecteurActivite = {
    code: string;
    libelle: string;
  };

  type Props = {
    id?: string;
    libelle: string;
    secteur: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    urlBase?: string;
  };

  let {
    id = undefined,
    libelle = 'Sélectionner un secteur d’activité',
    secteur = $bindable(),
    optionDefautIntitule = "Sélectionner un secteur d'activité",
    optionDefautSelectionnable = false,
    urlBase = '',
  }: Props = $props();

  let options = $state<Option[]>([]);

  onMount(async () => {
    const reponse = await axios.get<SecteurActivite[]>(`${urlBase}/api/annuaire/secteurs-activite`);
    options = reponse.data.map((secteur) => ({
      valeur: secteur.code,
      libelle: secteur.libelle,
    }));
  });
</script>

<SelecteurSimple
  {id}
  {libelle}
  {options}
  bind:valeurSelectionnee={secteur}
  {optionDefautIntitule}
  {optionDefautSelectionnable}
/>
