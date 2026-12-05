<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import type { Option } from '$lib/ui/SelecteurSimple';
  import SelecteurSimple from '$lib/ui/SelecteurSimple.svelte';

  type TrancheEffectif = {
    code: string;
    libelle: string;
  };

  type Props = {
    enErreur?: boolean;
    id?: string;
    libelle: string;
    tailleOrganisation: string;
    optionDefautIntitule?: string;
    optionDefautSelectionnable?: boolean;
    urlBase?: string;
    tranchesEffectif?: readonly TrancheEffectif[];
  };
  let {
    enErreur,
    id = undefined,
    libelle = "Sélectionner une taille d'organisation",
    tailleOrganisation = $bindable(),
    optionDefautIntitule = "Sélectionner une taille d'organisation",
    optionDefautSelectionnable = false,
    urlBase = '',
    tranchesEffectif,
  }: Props = $props();

  const messageErreur = $derived(enErreur ? "Veuillez saisir une taille d'organisation" : undefined);

  let entréesDistantes = $state<TrancheEffectif[]>([]);
  const options: Option[] = $derived(
    (tranchesEffectif ?? entréesDistantes)
      .filter((trancheEffectif) => trancheEffectif.code !== 'NN')
      .map((trancheEffectif) => ({
        valeur: trancheEffectif.code,
        libelle: trancheEffectif.libelle,
      }))
  );

  onMount(async () => {
    if (tranchesEffectif) return;
    const reponse = await axios.get<TrancheEffectif[]>(`${urlBase}/api/annuaire/tranches-effectif`);
    entréesDistantes = reponse.data;
  });
</script>

<SelecteurSimple
  {enErreur}
  {id}
  {libelle}
  {messageErreur}
  {options}
  bind:valeurSelectionnee={tailleOrganisation}
  {optionDefautIntitule}
  {optionDefautSelectionnable}
/>
