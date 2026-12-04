<script lang="ts">
  import { Typologie } from '$lib/catalogue/Catalogue.types';
  import { nombreResultats } from '$lib/catalogue/stores/nombreResultats.store';
  import { rechercheParTypologie } from '$lib/catalogue/stores/rechercheParTypologie.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  let { valeur, libelle, icone }: { valeur: Typologie; libelle: string; icone: string } = $props();

  let actif = $derived($rechercheParTypologie.includes(valeur));
</script>

<div class="choix">
  <CaseACocher
    id={valeur}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParTypologie = [...$rechercheParTypologie, valeur];
      } else {
        $rechercheParTypologie = $rechercheParTypologie.filter((v) => v !== valeur);
      }
    }}
  >
    <img src={`/assets/images/${icone}.svg`} width="24" height="24" alt="" />{libelle}
  </CaseACocher>
  <span class="compte">{$nombreResultats.parTypologie[valeur]}</span>
</div>
