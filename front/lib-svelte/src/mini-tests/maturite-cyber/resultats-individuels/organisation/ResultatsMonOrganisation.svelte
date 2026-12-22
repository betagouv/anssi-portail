<script lang="ts">
  import PartageTest from '@mini-tests/PartageTest.svelte';
  import ResultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import { niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';
  import Lien from '@ui/Lien.svelte';

  import TuilesMaturite from './TuilesMaturite.svelte';

  interface Props {
    dateRealisation?: Date;
    idNiveau: IdNiveau;
    mode?: 'autonome';
    urlBase?: string;
  }

  let { dateRealisation, idNiveau, mode, urlBase = '' }: Props = $props();

  const niveauCourant = $derived(niveauxMaturite.find((niveau) => niveau.id === idNiveau) || niveauxMaturite[0]);
  const dateFormatée = $derived(
    dateRealisation ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(dateRealisation) : undefined
  );

  const niveauFaible = $derived(['insuffisant', 'emergent', 'intermediaire'].includes(niveauCourant.id));

  const parcoursPromu = $derived(niveauFaible ? 'allégé' : 'complet');
</script>

<ResultatMiniTest
  titrePage={mode === 'autonome' ? 'Maturité cyber de votre organisation' : undefined}
  promotionParcours={parcoursPromu}
  {mode}
  {urlBase}
>
  <div class="conteneur-resultat">
    <div>
      {#if dateFormatée}
        <div class="date-realisation">Test réalisé le {dateFormatée}</div>
      {/if}
      <h2 class="fr-h4">Niveau de maturité le plus proche</h2>
    </div>
    <TuilesMaturite {niveauCourant} {urlBase} />
    <p>
      {niveauCourant.description}
      <Lien href={`${urlBase}/niveaux-maturite`} neutre libelle="En savoir plus sur les niveaux"></Lien>
    </p>
  </div>
</ResultatMiniTest>

{#if mode !== 'autonome'}
  <PartageTest cheminPartagé="/test-maturite" sujetMail="Test de maturité Cyber" typeDeRetour="test-maturité" />
{/if}

<style lang="scss">
  .conteneur-resultat {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    h2,
    p {
      margin: 0;
    }
  }

  .date-realisation {
    color: #3a3a3a;
    margin-bottom: 4px;
  }
</style>
