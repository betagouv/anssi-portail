<script lang="ts">
  import Modale from '@ui/Modale.svelte';

  import type { CibleChamp } from '../document/ciblesChamps';
  import type { DocumentPssi } from '../document/document.types';
  import type { NuméroÉtape } from '../etat/etatPssi.types';
  import ApercuDocument from './ApercuDocument.svelte';

  type Props = {
    estOuverte: boolean;
    document: DocumentPssi;
    étape: NuméroÉtape;
    surChampÀCompléter: (cible: CibleChamp) => void;
  };

  let { estOuverte = $bindable(), document, étape, surChampÀCompléter }: Props = $props();
</script>

<Modale titre="Aperçu de votre PSSI" bind:estOuverte>
  <div class="apercu">
    <ApercuDocument {document} {étape} {surChampÀCompléter} zoomMaximal={1} />
  </div>
</Modale>

<style lang="scss">
  .apercu {
    --hauteur-maximale-apercu: 70vh;
  }
</style>
