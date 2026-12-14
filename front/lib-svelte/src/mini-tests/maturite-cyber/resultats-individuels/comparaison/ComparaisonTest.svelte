<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import { couleursDeNiveau, niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';
  import type { IdNiveau } from '@niveaux-maturite/NiveauxMaturite.type';
  import Bouton from '@ui/Bouton.svelte';
  import IllustrationDragonPasDeResultat from '@ui/IllustrationDragonPasDeResultat.svelte';

  import GraphiqueAnneau from '../../../../test-maturite/graphiques/GraphiqueAnneau.svelte';
  import LegendeAnneau from '../../../../test-maturite/graphiques/LegendeAnneau.svelte';
  import type { Serie, SerieRadar } from '../../../../test-maturite/graphiques/Serie';
  import PartageTest from '../../../../test-maturite/partage/PartageTest.svelte';
  import type {
    DernierResultatTest,
    InfosOrganisation,
    RepartitionResultatsTestPourUnNiveau,
  } from '../../../../test-maturite/resultats/ResultatsTest.type';
  import { construisSerie } from '../../../../test-maturite/resultats/resultatTest';
  import RadarMaturite from '../../RadarMaturite.svelte';
  import ResumeRadarComparaison from './ResumeRadarComparaison.svelte';

  const libelleDeNiveau = (idNiveau: IdNiveau) => {
    return niveauxMaturite.find((niveau) => niveau.id === idNiveau)!.label;
  };

  let niveauCourant: IdNiveau | undefined = $state();
  let infosOrganisation: InfosOrganisation | undefined = $state();
  let libelleNiveauCourant: string | undefined = $state();
  let serie: Serie = $state([]);
  let seriesRadar: SerieRadar[] = $state([]);

  async function chargeDernierResultat() {
    const reponse = await axios.get<DernierResultatTest>('/api/resultats-test/dernier');
    niveauCourant = reponse.data.idNiveau;
    libelleNiveauCourant = libelleDeNiveau(niveauCourant);
    infosOrganisation = reponse.data.organisation;
  }

  async function chargeRepartitionsDesResultats() {
    if (!infosOrganisation) return;

    const parametres = new URLSearchParams({
      secteur: filtre.secteur ? infosOrganisation.secteur?.code || '' : '',
      tailleOrganisation: filtre.taille ? infosOrganisation.trancheEffectif?.code || '' : '',
      region: filtre.region ? infosOrganisation.region?.code || '' : '',
    });
    const reponse = await axios.get<RepartitionResultatsTestPourUnNiveau[]>(
      '/api/repartition-resultats-test?' + parametres.toString()
    );
    if (reponse.status === 204) {
      serie = [];
      seriesRadar = [];
      return;
    }

    const repartitions = reponse.data;

    serie = construisSerie({
      repartitions,
      mode: 'absolu',
    });

    seriesRadar = repartitions.map((repartitionPourUnNiveau) => ({
      id: repartitionPourUnNiveau.id,
      couleur: couleursDeNiveau[repartitionPourUnNiveau.id],
      valeurs: repartitionPourUnNiveau.valeurs,
    }));
  }

  onMount(async () => {
    await chargeDernierResultat();
    await chargeRepartitionsDesResultats();
  });

  let filtre: Record<'secteur' | 'taille' | 'region', boolean> = $state({
    secteur: false,
    taille: false,
    region: false,
  });

  const reinitialiseLesFiltres = async () => {
    filtre = {
      secteur: false,
      taille: false,
      region: false,
    };
    await chargeRepartitionsDesResultats();
  };

  const basculeLeFiltre = async (cle: 'secteur' | 'taille' | 'region') => {
    filtre[cle] = !filtre[cle];
    await chargeRepartitionsDesResultats();
  };
</script>

{#if infosOrganisation}
  <dsfr-container class="filtres">
    <div class="contenu-section">
      <div class="description">
        <p>
          <strong>
            Affinez votre comparaison en filtrant les résultats par secteur d’activité, taille d’organisation et région.
          </strong>
        </p>
        <p>Ces filtres peuvent être combinés pour une analyse plus précise.</p>
      </div>
      <div class="tags">
        {#if infosOrganisation.secteur}
          <dsfr-tag
            label={infosOrganisation.secteur.libelle}
            type="pressable"
            pressed={filtre.secteur}
            onselected={() => basculeLeFiltre('secteur')}
            onunselected={() => basculeLeFiltre('secteur')}
          ></dsfr-tag>
        {/if}
        {#if infosOrganisation.trancheEffectif}
          <dsfr-tag
            label={infosOrganisation.trancheEffectif.libelle}
            type="pressable"
            pressed={filtre.taille}
            onselected={() => basculeLeFiltre('taille')}
            onunselected={() => basculeLeFiltre('taille')}
          ></dsfr-tag>
        {/if}
        {#if infosOrganisation.region}
          <dsfr-tag
            label={infosOrganisation.region.libelle}
            type="pressable"
            pressed={filtre.region}
            onselected={() => basculeLeFiltre('region')}
            onunselected={() => basculeLeFiltre('region')}
          ></dsfr-tag>
        {/if}
      </div>
      <p class="note texte-mention-xs">
        Certains filtres peuvent ne pas donner de résultat. Nos données s’enrichissent régulièrement grâce aux tests
        réalisés.
      </p>
    </div>
  </dsfr-container>
{/if}
{#if serie.length > 0}
  <dsfr-container class="repartition-organisations">
    <div class="contenu-section">
      <h2>Répartition des organisations</h2>
      <div class="repartition-niveaux-maturite">
        <GraphiqueAnneau {serie} nomDeLaDonnee="organisations" />
        <LegendeAnneau {serie} actif={libelleNiveauCourant} />
      </div>
    </div>
  </dsfr-container>
  <dsfr-container class="separator">
    <hr />
  </dsfr-container>
  <dsfr-container class="repartition-reponses">
    <div class="contenu-section">
      <h2>Répartition des réponses</h2>
      <RadarMaturite series={seriesRadar} affichageReduit />
      <ResumeRadarComparaison series={seriesRadar} actif={niveauCourant} />
      <div class="message-information texte-mention-xs">
        Le résultat obtenu est une évaluation indicative basée sur un modèle élaboré par l’ANSSI. La maturité cyber
        n’est pas une évaluation du niveau de sécurité des systèmes d’information d’une organisation mais de sa posture
        à l’égard des enjeux cyber.
      </div>
    </div>
  </dsfr-container>
{:else}
  <dsfr-container class="pas-assez-de-resultats">
    <div class="contenu-section">
      <IllustrationDragonPasDeResultat texteAlternatif="Pas assez de résultats" petit />
      <h4>Pas de résultat 😔</h4>
      <p>
        Nous n’avons pas encore assez de données pour afficher une comparaison fiable avec les filtres sélectionnés.
      </p>
      <Bouton libelle="Réinitialiser les filtres" type="tertiaire" taille="md" surClic={reinitialiseLesFiltres} />
    </div>
  </dsfr-container>
{/if}

<PartageTest cheminPartagé="/test-maturite" sujetMail="Test de maturité Cyber" typeDeRetour="test-maturité" />

<style lang="scss">
  @use '../../../../../../assets/styles/responsive' as *;

  hr {
    height: 1px;
    border: 0;
    background-color: var(--background-default-grey) ddd;
    max-width: var(--largeur-max-contenu);
  }

  .note {
    font-style: normal;
    margin: 0;
  }

  .filtres {
    padding: 32px 0 0;

    .contenu-section {
      display: flex;
      flex-direction: column;

      .tags {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
        margin-top: 16px;
      }

      .note {
        font-style: normal;
        margin: 0;
      }
    }
  }

  .repartition-organisations {
    padding: 32px 0 48px;

    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 48px;

      .repartition-niveaux-maturite {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-evenly;
        gap: 56px;
        @include a-partir-de(md) {
          flex-direction: row;
        }
      }
    }
  }

  .repartition-reponses {
    padding: 48px 0;

    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 32px;

      @include a-partir-de(md) {
        gap: 48px;
      }

      h2 {
        margin-bottom: 32px;
        @include a-partir-de(md) {
          margin: 0;
        }
      }

      .message-information {
        margin-top: 16px;
        padding: 24px 0;
      }
    }
  }

  .pas-assez-de-resultats {
    .contenu-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: center;
      text-align: center;
      padding-bottom: 4.5rem;
    }

    h4 {
      font-size: 1.375rem;
      line-height: 1.75rem;
      max-width: 588px;
      @include a-partir-de(sm) {
        font-size: 1.5rem;
        line-height: 2rem;
      }
    }

    p {
      font-size: 1.125rem;
      line-height: 1.75rem;
      max-width: 588px;
    }
  }
</style>
