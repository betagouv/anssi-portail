<script lang="ts">
  import { Source } from '$lib/catalogue/Catalogue.types';
  import { nombreResultats } from '$lib/catalogue/stores/nombreResultats.store';
  import { rechercheParSource } from '$lib/catalogue/stores/rechercheParSource.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  let { valeur, libelle }: { valeur: Source; libelle: string } = $props();
  let actif = $derived($rechercheParSource.includes(valeur));
</script>

<div class="choix">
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
  <span class="compte">{$nombreResultats.parSource[valeur]}</span>
</div>
