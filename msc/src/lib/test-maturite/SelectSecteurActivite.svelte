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
    enErreur?: boolean;
    id?: string;
    libelle: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    secteur: string;
    urlBase?: string;
  };

  let {
    enErreur,
    id = undefined,
    libelle = 'Sélectionner un secteur d’activité',
    optionDefautIntitule = "Sélectionner un secteur d'activité",
    optionDefautSelectionnable = false,
    secteur = $bindable(),
    urlBase = '',
  }: Props = $props();

  let options = $state<Option[]>([]);

  const messageErreur = $derived(enErreur ? "Veuillez saisir un secteur d'activité" : undefined);

  onMount(async () => {
    const reponse = await axios.get<SecteurActivite[]>(`${urlBase}/api/annuaire/secteurs-activite`);
    options = reponse.data.map((secteur) => ({
      valeur: secteur.code,
      libelle: secteur.libelle,
    }));
  });
</script>

<SelecteurSimple
  {enErreur}
  {id}
  {libelle}
  {messageErreur}
  {optionDefautIntitule}
  {optionDefautSelectionnable}
  {options}
  bind:valeurSelectionnee={secteur}
/>
