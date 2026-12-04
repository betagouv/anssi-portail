<script lang="ts">
  import type { DroitAcces } from '$lib/catalogue/Catalogue.types';
  import { nombreResultats } from '$lib/catalogue/stores/nombreResultats.store';
  import { rechercheParDroitAcces } from '$lib/catalogue/stores/rechercheParDroitAcces.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  let { valeur, libelle }: { valeur: DroitAcces; libelle: string } = $props();
  let actif = $derived($rechercheParDroitAcces.includes(valeur));
</script>

<div class="choix">
  <CaseACocher
    id={valeur}
    libellé={libelle}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParDroitAcces = [...$rechercheParDroitAcces, valeur];
      } else {
        $rechercheParDroitAcces = $rechercheParDroitAcces.filter((v) => v !== valeur);
      }
    }}
  />
  <span class="compte">{$nombreResultats.parDroitAcces[valeur]}</span>
</div>
