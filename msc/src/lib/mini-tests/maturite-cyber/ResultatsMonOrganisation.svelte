<script lang="ts">
  import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '$lib/niveaux-maturite/NiveauxMaturite.type';
  import Lien from '$lib/ui/Lien.svelte';

  import EncartDeRecommandationSelonMaturite from './EncartDeRecommandationSelonMaturite.svelte';
  import PartageTest from './PartageTest.svelte';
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
          timeZone: 'Europe/Paris',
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
      <h5>{niveau.label}</h5>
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
  @use '../../../styles/responsive' as *;

  .resultats-test {
    padding: 24px 0 48px;

    .contenu-section {
      padding: 0 0 16px;
      overflow: hidden;

      h2 {
        margin: 0 0 40px;
        font-size: 2rem;
        line-height: 2.5rem;
        @include a-partir-de(sm) {
          font-size: 2.5rem;
          line-height: 3rem;
        }
      }

      :global(a) {
        margin: 16px 0;
      }
    }

    .description-niveau {
      margin: 32px 0;
      padding-left: 22px;
      position: relative;

      @include a-partir-de(sm) {
        margin-left: 32px;
      }

      &:before {
        content: '';
        display: block;
        position: absolute;
        top: 6px;
        left: 0;
        height: calc(100% - 6px);
        background-color: var(--artwork-minor-blue-france);
        min-width: 4px;
        border-radius: unset;
      }

      h5 {
        font-size: 1.5rem;
        line-height: 2rem;
        margin-bottom: 8px;
      }

      p {
        font-size: 1.125rem;
        line-height: 1.75rem;
      }
    }
  }

  .date-realisation {
    color: #3a3a3a;
    margin-bottom: 4px;
  }
</style>
