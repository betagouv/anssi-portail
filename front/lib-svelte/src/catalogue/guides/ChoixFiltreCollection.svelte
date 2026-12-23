<script lang="ts">
  import CompteurFiltre from '@catalogue/CompteurFiltre.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChoixFiltre from '@ui/ChoixFiltre.svelte';

  import { CollectionGuide } from '../Guide.types';
  import { nombreGuides } from '../stores/guides/nombreGuides.store';
  import { rechercheParCollection } from '../stores/guides/rechercheParCollection.store';

  let { valeur }: { valeur: CollectionGuide } = $props();
  let actif = $derived($rechercheParCollection.includes(valeur));
</script>

<ChoixFiltre>
  <CaseACocher
    id={valeur}
    libellé={valeur}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParCollection = [...$rechercheParCollection, valeur];
      } else {
        $rechercheParCollection = $rechercheParCollection.filter((v) => v !== valeur);
      }
    }}
  />
  <CompteurFiltre nombre={$nombreGuides.parCollection[valeur]} />
</ChoixFiltre>
