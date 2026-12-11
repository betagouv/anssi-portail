<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';
  import { toStore } from 'svelte/store';

  import CarteFinancement from '$lib/financements/CarteFinancement.svelte';
  import type { RésuméFinancement } from '$lib/financements/financement';
  import { filtreLesFinancements } from '$lib/financements/stores/financementsFiltre.store';
  import { rechercheParRegion } from '$lib/financements/stores/rechercheParRegion.store';
  import { rechercheParTypeFinancement } from '$lib/financements/stores/rechercheParTypeFinancement.store';
  import { rechercheParTypeOrganisation } from '$lib/financements/stores/rechercheParTypeOrganisation.store';
  import type { Région } from '$lib/mini-tests/maturite-cyber/SelectRegion.svelte';
  import { utiliseProfil } from '$lib/profils/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import FiltresBureau from '$lib/ui/FiltresBureau.svelte';
  import FiltresMobile from '$lib/ui/FiltresMobile.svelte';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationPasDeResultatDeRecherche from '$lib/ui/IllustrationPasDeResultatDeRecherche.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  import FiltresFinancements from './FiltresFinancements.svelte';

  const profil = utiliseProfil();

  const { financements, régions }: { financements: RésuméFinancement[]; régions: readonly Région[] } = $props();
  const financementsFiltre = filtreLesFinancements(toStore(() => financements));

  const estConnecte = $derived(!!$profil);

  const reinitialiseFiltres = () => {
    rechercheParRegion.reinitialise();
    rechercheParTypeOrganisation.reinitialise();
    rechercheParTypeFinancement.reinitialise();
  };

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
  <FiltresFinancements
    {régions}
    typesOrganisation={$financementsFiltre.typesOrganisation}
    typesFinancement={$financementsFiltre.typesFinancement}
    {estConnecte}
  />
</FiltresMobile>

<div class="financements">
  <DsfrContainer>
    <div class="contenu-section">
      <div class="entete">
        <Lien href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert" blank libelle="Proposer un financement" />
      </div>
      <div class="contenu">
        <FiltresBureau filtreActif={$financementsFiltre.filtreActif}>
          <FiltresFinancements
            {régions}
            typesOrganisation={$financementsFiltre.typesOrganisation}
            typesFinancement={$financementsFiltre.typesFinancement}
            {estConnecte}
          />
        </FiltresBureau>
        <div class="grille-cartes">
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
        </div>
      </div>
    </div>
  </DsfrContainer>
</div>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .financements {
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
