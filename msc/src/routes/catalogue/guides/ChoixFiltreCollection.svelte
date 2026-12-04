<script lang="ts">
  import { CollectionGuide } from '$lib/catalogue/Guide.types';
  import { nombreGuides } from '$lib/catalogue/stores/guides/nombreGuides.store';
  import { rechercheParCollection } from '$lib/catalogue/stores/guides/rechercheParCollection.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  let { valeur }: { valeur: CollectionGuide } = $props();
  let actif = $derived($rechercheParCollection.includes(valeur));
</script>

<div class="choix">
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
  <span class="compte">{$nombreGuides.parCollection[valeur]}</span>
</div>
