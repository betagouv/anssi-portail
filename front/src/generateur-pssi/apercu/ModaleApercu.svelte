<script lang="ts">
  import Bouton from '@ui/Bouton.svelte';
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
    surTéléchargement: () => void;
    téléchargementEnCours?: boolean;
  };

  let {
    estOuverte = $bindable(),
    document,
    étape,
    surChampÀCompléter,
    surTéléchargement,
    téléchargementEnCours = false,
  }: Props = $props();
</script>

<Modale titre="Aperçu de votre PSSI" bind:estOuverte>
  <div class="apercu">
    <ApercuDocument {document} {étape} {surChampÀCompléter} zoomMaximal={1} />
  </div>
  {#snippet actions()}
    <Bouton
      desactive={téléchargementEnCours}
      etire
      icone="download-line"
      libelle="Télécharger"
      surClic={surTéléchargement}
    />
  {/snippet}
</Modale>

<style lang="scss">
  .apercu {
    --hauteur-maximale-apercu: 70vh;
  }
</style>
