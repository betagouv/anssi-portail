<script module lang="ts">
  export type Etat = 'ok' | 'ko';
  type TailleImage = '588' | 'origine';
  export type SanteGuide = {
    id: string;
    documents: { nom: string; etat: Etat }[];
    images: Record<TailleImage, Etat>;
  };
  type SanteGuides = {
    guidesAvecProbleme: SanteGuide[];
    guidesEnBonneSante: SanteGuide[];
  };
</script>

<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import TableSanteGuides from './TableSanteGuides.svelte';

  let guidesAvecDocumentsManquants: SanteGuide[] = $state([]);

  let guidesOk: SanteGuide[] = $state([]);

  onMount(async () => {
    const reponse = await axios.get<SanteGuides>('/api/sante-guides');
    guidesOk = reponse.data.guidesEnBonneSante;
    guidesAvecDocumentsManquants = reponse.data.guidesAvecProbleme;
  });
</script>

<div class="dsfr-container">
  <h1 class="fr-h2">Santé des guides</h1>

  <h2 class="fr-h3">Documents/images absents</h2>
  <TableSanteGuides guides={guidesAvecDocumentsManquants}></TableSanteGuides>

  <h2 class="fr-h3">Ok</h2>
  <TableSanteGuides guides={guidesOk}></TableSanteGuides>
</div>

<style lang="scss">
  .dsfr-container {
    padding-top: 48px;
    padding-bottom: 48px;
  }
</style>
