<script lang="ts">
  import { niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';
  import Lien from '@ui/Lien.svelte';

  import PartageTest from '../../../../test-maturite/partage/PartageTest.svelte';
  import EncartDeRecommandationSelonMaturite from './EncartDeRecommandationSelonMaturite.svelte';
  import TuilesMaturite from './TuilesMaturite.svelte';

  interface Props {
    animeTuiles?: boolean;
    dateRealisation?: Date;
    defilementAutomatique?: boolean;
    idNiveau: IdNiveau;
    mode?: 'autonome';
    urlBase?: string;
  }

  let {
    animeTuiles = true,
    dateRealisation,
    defilementAutomatique = true,
    idNiveau,
    mode,
    urlBase = '',
  }: Props = $props();

  const trouveNiveauMaturiteParId = (id: string) =>
    niveauxMaturite.find((niveau) => niveau.id === id) || niveauxMaturite[0];

  const niveau = $derived(trouveNiveauMaturiteParId(idNiveau));

  const dateFormatee = $derived(
    dateRealisation
      ? new Intl.DateTimeFormat('fr-FR', {
          dateStyle: 'long',
        }).format(new Date(dateRealisation))
      : undefined
  );
</script>

<dsfr-container class="resultats-test">
  <div class="contenu-section">
    {#if dateFormatee}
      <div class="date-realisation">Test réalisé le {dateFormatee}</div>
    {/if}
    <h2>Niveau de maturité le plus proche&nbsp;: {niveau.label}</h2>
    <TuilesMaturite niveauCourant={niveau} {animeTuiles} {defilementAutomatique} {urlBase} />
    <div class="description-niveau">
      <h3>{niveau.label}</h3>
      <p>
        {niveau.description}
        <Lien href={`${urlBase}/niveaux-maturite`} neutre blank libelle="En savoir plus sur les niveaux"></Lien>
      </p>
    </div>
  </div>
</dsfr-container>

<EncartDeRecommandationSelonMaturite {niveau} {urlBase} />

{#if mode !== 'autonome'}
  <PartageTest cheminPartagé="/test-maturite" sujetMail="Test de maturité Cyber" typeDeRetour="test-maturité" />
{/if}

<style lang="scss">
  .date-realisation {
    color: #3a3a3a;
    margin-bottom: 4px;
  }
</style>
