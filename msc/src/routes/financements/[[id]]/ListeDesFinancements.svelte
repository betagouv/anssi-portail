<script lang="ts">
  import { onMount, untrack } from 'svelte';

  import axios from '@anssi-portail/axios';

  import CarteFinancement from '$lib/financements/CarteFinancement.svelte';
  import type { RésuméFinancement } from '$lib/financements/financement';
  import SqueletteCarteFinancement from '$lib/financements/SqueletteCarteFinancement.svelte';
  import { financementsStore } from '$lib/financements/stores/financements.store';
  import { financementsFiltre } from '$lib/financements/stores/financementsFiltre.store';
  import { rechercheParRegion } from '$lib/financements/stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from '$lib/financements/stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from '$lib/financements/stores/rechercheParTypeOrganisation.store';
  import { utiliseProfil } from '$lib/stores/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import FiltresBureau from '$lib/ui/FiltresBureau.svelte';
  import FiltresMobile from '$lib/ui/FiltresMobile.svelte';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationPasDeResultatDeRecherche from '$lib/ui/IllustrationPasDeResultatDeRecherche.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import FiltresFinancements from './FiltresFinancements.svelte';

  const profil = utiliseProfil();

  type Props = {
    financementsInitiaux?: RésuméFinancement[];
  };

  const { financementsInitiaux = [] }: Props = $props();
  financementsStore.initialise(untrack(() => financementsInitiaux));

  let financements = $state<RésuméFinancement[]>([]);
  let chargement = $state(false);

  const estConnecte = $derived(!!$profil);

  const reinitialiseFiltres = () => {
    rechercheParRegion.reinitialise();
    rechercheParTypeOrganisation.reinitialise();
    rechercheParTypeFinancement.reinitialise();
  };

  onMount(async () => {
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
</script>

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

<dsfr-container class="financements">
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
</dsfr-container>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  dsfr-container {
    padding: 0 0 40px;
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
