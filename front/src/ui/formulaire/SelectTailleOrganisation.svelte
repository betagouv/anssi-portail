<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import type { Option } from '@ui/formulaire/SelecteurSimple';
  import SelecteurSimple from '@ui/formulaire/SelecteurSimple.svelte';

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
  };
  let {
    enErreur,
    id = undefined,
    libelle = "Sélectionner une taille d'organisation",
    tailleOrganisation = $bindable(),
    optionDefautIntitule = "Sélectionner une taille d'organisation",
    optionDefautSelectionnable = false,
    urlBase = '',
  }: Props = $props();

  let options = $state<Option[]>([]);

  const messageErreur = $derived(enErreur ? "Veuillez saisir une taille d'organisation" : undefined);

  onMount(async () => {
    const reponse = await axios.get<TrancheEffectif[]>(`${urlBase}/api/annuaire/tranches-effectif`);
    options = reponse.data
      .filter((trancheEffectif) => trancheEffectif.code !== 'NN')
      .map((trancheEffectif) => ({
        valeur: trancheEffectif.code,
        libelle: trancheEffectif.libelle,
      }));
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
