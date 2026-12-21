<script lang="ts">
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChoixFiltre from '@ui/ChoixFiltre.svelte';

  import { rechercheParTypeFinancement } from './stores/rechercheParTypeFinancement.store';

  let { valeur, libelle }: { valeur: string; libelle: string } = $props();
  let actif = $derived($rechercheParTypeFinancement.includes(valeur));
</script>

<ChoixFiltre>
  <CaseACocher
    id={valeur}
    libellé={libelle}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParTypeFinancement = [...$rechercheParTypeFinancement, valeur];
      } else {
        $rechercheParTypeFinancement = $rechercheParTypeFinancement.filter((v) => v !== valeur);
      }
    }}
  />
</ChoixFiltre>
