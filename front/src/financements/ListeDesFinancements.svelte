<script lang="ts">
  import axios from 'axios';
  import { onMount, untrack } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import { profilStore } from '@identification/profil.store';
  import { cheminDePage } from '@seo/cheminDePage';
  import { entréeDePage } from '@seo/donneesStructurees';
  import Bouton from '@ui/Bouton.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import FiltresBureau from '@ui/FiltresBureau.svelte';
  import FiltresMobile from '@ui/FiltresMobile.svelte';
  import Heros from '@ui/Heros.svelte';
  import IllustrationPasDeResultatDeRecherche from '@ui/IllustrationPasDeResultatDeRecherche.svelte';
  import Lien from '@ui/Lien.svelte';

  import CarteFinancement from './CarteFinancement.svelte';
  import FiltresFinancements from './FiltresFinancements.svelte';
  import type { RésuméFinancement } from './financement';
  import SqueletteCarteFinancement from './SqueletteCarteFinancement.svelte';
  import { financementsStore } from './stores/financements.store';
  import { financementsFiltre } from './stores/financementsFiltre.store';
  import { rechercheParRegion } from './stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from './stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from './stores/rechercheParTypeOrganisation.store';

  type Props = {
    financementsInitiaux?: RésuméFinancement[];
  };

  const { financementsInitiaux }: Props = $props();
  financementsStore.initialise(untrack(() => financementsInitiaux ?? []));

  let financements = $state<RésuméFinancement[]>([]);
  let chargement = $state(false);

  const estConnecte = profilStore.utilisateurEstConnecte();

  const reinitialiseFiltres = () => {
    rechercheParRegion.reinitialise();
    rechercheParTypeOrganisation.reinitialise();
    rechercheParTypeFinancement.reinitialise();
  };

  onMount(async () => {
    if (financementsInitiaux) return;
    try {
      chargement = true;
      const reponse = await axios.get<RésuméFinancement[]>('/api/financements');
      financements = reponse.data;
    } catch {
      financements = [];
    } finally {
      chargement = false;
      financementsStore.initialise(financements ?? []);
    }
  });
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Financements cyber' };
  const cheminCanonique = cheminDePage();
</script>

<Seo
  {cheminCanonique}
  donnéesStructurées={({ url }) => {
    if (!financementsInitiaux) return;
    return {
      type: 'CollectionPage',
      filAriane: propriétésFilAriane,
      liste: financementsInitiaux.map((financement) =>
        entréeDePage(url, financement.nom, '/financements/' + financement.id)
      ),
    };
  }}
/>

<Heros
  titre="Financements cyber"
  description="Bénéficiez d'accompagnements financés ou de subventions pour renforcer la maturité cyber de votre organisation."
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
/>

<FiltresMobile filtreActif={$financementsFiltre.filtreActif}>
  <FiltresFinancements {chargement} {estConnecte} />
</FiltresMobile>

<div class="dsfr-container financements">
  <div class="contenu-section">
    <div class="entete">
      <Lien href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert" blank libelle="Proposer un financement" />
    </div>
    <div class="contenu">
      <FiltresBureau filtreActif={$financementsFiltre.filtreActif}>
        <FiltresFinancements {chargement} {estConnecte} />
      </FiltresBureau>
      <div class="grille-cartes">
        {#if chargement}
          <SqueletteCarteFinancement />
          <SqueletteCarteFinancement />
          <SqueletteCarteFinancement />
          <SqueletteCarteFinancement />
          <SqueletteCarteFinancement />
        {:else}
          {#each $financementsFiltre.resultat as financement (financement.id)}
            <CarteFinancement {financement} baliseTitre="h2" />
          {:else}
            <div class="aucun-resultat">
              <div class="illustration">
                <IllustrationPasDeResultatDeRecherche />
              </div>
              <p class="fr-h2">Désolé, aucun résultat trouvé</p>
              <Bouton libelle="Réinitialiser les filtres" surClic={reinitialiseFiltres}></Bouton>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../assets/styles/responsive' as *;

  .dsfr-container {
    padding-block: 0 40px;
    .contenu-section {
      padding-top: 2rem;
      padding-bottom: 3rem;

      .entete {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 2rem;
      }

      .contenu {
        display: flex;
        gap: 1.5rem;
      }

      .grille-cartes {
        display: grid;
        row-gap: 24px;
        column-gap: 24px;
        flex: 1 0 0;
        grid-template-columns: 1fr;
        margin-bottom: auto;

        @include a-partir-de(sm) {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .aucun-resultat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          grid-column: 1 / -1;
          text-align: center;

          .illustration {
            height: 250px;
          }
        }
      }
    }
  }
</style>
