<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import type { Option } from '$lib/ui/SelecteurSimple';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

  type Props = {
    id?: string;
    libelle: string;
    region: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    urlBase?: string;
  };

  let {
    id = undefined,
    libelle,
    region = $bindable(),
    optionDefautIntitule = 'Sélectionner une région / un territoire',
    optionDefautSelectionnable = false,
    urlBase = '',
  }: Props = $props();

  type Region = {
    codeIso: string;
    nom: string;
  };

  let options = $state<Option[]>([]);

  onMount(async () => {
    const reponse = await axios.get<Region[]>(`${urlBase}/api/annuaire/regions`);
    options = reponse.data.map((region) => ({
      valeur: region.codeIso,
      libelle: region.nom,
    }));
  });
</script>

<SelecteurSimple
  {id}
  {libelle}
  {options}
  bind:valeurSelectionnee={region}
  {optionDefautIntitule}
  {optionDefautSelectionnable}
/>
