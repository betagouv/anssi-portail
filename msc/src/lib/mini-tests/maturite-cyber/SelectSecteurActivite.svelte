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
    secteurs?: readonly SecteurActivite[];
  };

  let {
    enErreur,
    id = undefined,
    libelle = 'Sélectionner un secteur d’activité',
    optionDefautIntitule = "Sélectionner un secteur d'activité",
    optionDefautSelectionnable = false,
    secteur = $bindable(),
    urlBase = '',
    secteurs,
  }: Props = $props();

  const messageErreur = $derived(enErreur ? "Veuillez saisir un secteur d'activité" : undefined);

  let entréesDistantes = $state<SecteurActivite[]>([]);
  const options: Option[] = $derived(
    (secteurs ?? entréesDistantes).map((secteur) => ({
      valeur: secteur.code,
      libelle: secteur.libelle,
    }))
  );

  onMount(async () => {
    if (secteurs) return;
    const reponse = await axios.get<SecteurActivite[]>(`${urlBase}/api/annuaire/secteurs-activite`);
    entréesDistantes = reponse.data;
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
