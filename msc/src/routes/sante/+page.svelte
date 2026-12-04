<script lang="ts">
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  import TableSanteGuides, { type SanteGuide } from './TableSanteGuides.svelte';

  type SanteGuides = {
    guidesAvecProbleme: SanteGuide[];
    guidesEnBonneSante: SanteGuide[];
  };

  let guidesAvecDocumentsManquants: SanteGuide[] = $state([]);

  let guidesOk: SanteGuide[] = $state([]);

  onMount(async () => {
    const reponse = await axios.get<SanteGuides>('/api/sante-guides');
    guidesOk = reponse.data.guidesEnBonneSante;
    guidesAvecDocumentsManquants = reponse.data.guidesAvecProbleme;
  });
</script>

<div id="sante">
  <dsfr-container>
    <h1 class="fr-h2">Santé des guides</h1>

    <h2 class="fr-h3">Documents/images absents</h2>
    <TableSanteGuides guides={guidesAvecDocumentsManquants}></TableSanteGuides>

    <h2 class="fr-h3">Ok</h2>
    <TableSanteGuides guides={guidesOk}></TableSanteGuides>
  </dsfr-container>
</div>

<style lang="scss">
  dsfr-container {
    padding-top: 48px;
    padding-bottom: 48px;
  }
</style>
