<script lang="ts">
  import { Langue } from '$lib/catalogue/Guide.types';
  import { nombreGuides } from '$lib/catalogue/stores/guides/nombreGuides.store';
  import { rechercheParLangue } from '$lib/catalogue/stores/guides/rechercheParLangue.store';
  import CaseACocher from '$lib/ui/CaseACocher.svelte';

  let { valeur, libelle }: { valeur: Langue; libelle: string } = $props();
  let actif = $derived($rechercheParLangue.includes(valeur));
</script>

<div class="choix">
  <CaseACocher
    id={valeur}
    libellé={libelle}
    coché={actif}
    surChangement={() => {
      if (!actif) {
        $rechercheParLangue = [...$rechercheParLangue, valeur];
      } else {
        $rechercheParLangue = $rechercheParLangue.filter((v) => v !== valeur);
      }
    }}
  />
  <span class="compte">{$nombreGuides.parLangue[valeur]}</span>
</div>
