<script lang="ts">
  import CompteurFiltre from '@catalogue/CompteurFiltre.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChoixFiltre from '@ui/ChoixFiltre.svelte';

  import { Source } from './Catalogue.types';
  import { nombreResultats } from './stores/nombreResultats.store';
  import { rechercheParSource } from './stores/rechercheParSource.store';

  let { valeur, libelle }: { valeur: Source; libelle: string } = $props();
  let actif = $derived($rechercheParSource.includes(valeur));
</script>

<ChoixFiltre>
  <CaseACocher
    id={valeur}
    libellé={libelle}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParSource = [...$rechercheParSource, valeur];
      } else {
        $rechercheParSource = $rechercheParSource.filter((v) => v !== valeur);
      }
    }}
  />
  <CompteurFiltre nombre={$nombreResultats.parSource[valeur]} />
</ChoixFiltre>
