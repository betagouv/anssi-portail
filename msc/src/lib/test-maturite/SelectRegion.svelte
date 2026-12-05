<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import type { Option } from '$lib/ui/SelecteurSimple';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

  type Props = {
    enErreur?: boolean;
    id?: string;
    libelle: string;
    region: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    urlBase?: string;
    régions?: readonly Region[];
  };

  let {
    enErreur,
    id = undefined,
    libelle,
    region = $bindable(),
    optionDefautIntitule = 'Sélectionner une région / un territoire',
    optionDefautSelectionnable = false,
    urlBase = '',
    régions,
  }: Props = $props();

  type Region = {
    codeIso: string;
    nom: string;
  };

  const messageErreur = $derived(enErreur ? 'Veuillez saisir une région / un territoire' : undefined);

  let entréesDistantes = $state<Region[]>([]);
  const options: Option[] = $derived(
    (régions ?? entréesDistantes).map((region) => ({
      valeur: region.codeIso,
      libelle: region.nom,
    }))
  );

  onMount(async () => {
    if (régions) return;
    const reponse = await axios.get<Region[]>(`${urlBase}/api/annuaire/regions`);
    entréesDistantes = reponse.data;
  });
</script>

<SelecteurSimple
  {enErreur}
  {id}
  {libelle}
  {messageErreur}
  {options}
  bind:valeurSelectionnee={region}
  {optionDefautIntitule}
  {optionDefautSelectionnable}
/>
