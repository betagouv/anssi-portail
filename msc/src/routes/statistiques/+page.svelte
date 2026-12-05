<script lang="ts">
  import axios from '@anssi-portail/axios';

  import type { RepartitionResultatsTestPourUnNiveau } from '$lib/mini-tests/maturite-cyber/ResultatsTest.type';
  import { construisSerie } from '$lib/mini-tests/maturite-cyber/resultatTest';
  import SelectRegion from '$lib/mini-tests/maturite-cyber/SelectRegion.svelte';
  import SelectSecteurActivite from '$lib/mini-tests/maturite-cyber/SelectSecteurActivite.svelte';
  import SelectTailleOrganisation from '$lib/mini-tests/maturite-cyber/SelectTailleOrganisation.svelte';
  import { niveauxMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.donnees';
  import Bouton from '$lib/ui/Bouton.svelte';
  import GraphiqueAnneau from '$lib/ui/graphiques/GraphiqueAnneau.svelte';
  import LegendeAnneau from '$lib/ui/graphiques/LegendeAnneau.svelte';
  import type { Serie } from '$lib/ui/graphiques/Serie';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '$lib/ui/IllustrationDragonPasDeResultat.svelte';

  import type { PageProps } from './$types';
  import Tuile from './Tuile.svelte';

  let { data }: PageProps = $props();
  const statistiques = $derived(data.statistiques);
  const serieNonFiltree = $derived(
    niveauxMaturite.map(({ label, id }) => ({
      libelle: label,
      valeur: statistiques.testsMaturite.parNiveau[id],
    }))
  );
  let serieFiltree: Serie = $state([]);

  let region = $state('');
  let secteur = $state('');
  let tailleOrganisation = $state('');
  const filtreActif = $derived(!!secteur || !!tailleOrganisation || !!region);

  const serie = $derived(filtreActif ? serieFiltree : serieNonFiltree);

  $effect(() => {
    if (!filtreActif) return;
    const parametres = new URLSearchParams({ secteur, tailleOrganisation, region });
    const controleur = new AbortController();
    void chargeRepartition(parametres, controleur.signal);
    return () => controleur.abort();
  });

  async function chargeRepartition(parametres: URLSearchParams, signal: AbortSignal) {
    try {
      const reponse = await axios.get<RepartitionResultatsTestPourUnNiveau[]>(
        '/api/repartition-resultats-test?' + parametres.toString(),
        { signal }
      );
      serieFiltree = reponse.status === 204 ? [] : construisSerie({ repartitions: reponse.data, mode: 'absolu' });
    } catch (erreur) {
      if (!signal.aborted) throw erreur;
    }
  }

  const reinitialiseLesFiltres = async () => {
    region = '';
    secteur = '';
    tailleOrganisation = '';
  };
</script>

<div id="statistiques">
  <Heros
    description="L'impact de MesServicesCyber en quelques chiffres"
    format="banniere"
    theme="clair"
    titre="Nos statistiques"
  />

  <dsfr-container class="statistiques">
    <div class="tuiles">
      <Tuile
        description="Utilisateurs inscrits"
        image="stat-utilisateurs-inscrits"
        mesure={statistiques.utilisateursInscrits}
      />
      <Tuile description="Tests cyber" image="stat-test-cyber" mesure={statistiques.testsRéalisés} />
      <Tuile
        description="Démarches de sécurisation"
        image="stat-demarches-de-securisation"
        mesure={statistiques.démarchesDeSécurisation}
      />
    </div>
    <div class="repartition">
      <div>
        <h2>Baromètre de la maturité cyber</h2>
        <span class="description">
          Répartition de la maturité cyber des organisations sur l’ensemble des tests réalisés.
        </span>
      </div>
      <div class="filtres">
        <p>Affinez les résultats en appliquant des filtres par secteur, région ou taille d’organisation.</p>

        <div class="champs">
          <div class="champ-filtre">
            <SelectSecteurActivite
              id="statistiques-secteur"
              secteurs={data.secteurs}
              bind:secteur
              libelle="Secteur d'activité"
              optionDefautIntitule="Tous les secteurs"
              optionDefautSelectionnable
            />
          </div>

          <div class="champ-filtre">
            <SelectRegion
              id="statistiques-region"
              régions={data.régions}
              bind:region
              libelle="Région"
              optionDefautIntitule="Toutes les régions"
              optionDefautSelectionnable
            />
          </div>

          <div class="champ-filtre">
            <SelectTailleOrganisation
              id="statistiques-taille"
              tranchesEffectif={data.tranchesEffectif}
              libelle="Taille de l'organisation"
              bind:tailleOrganisation
              optionDefautIntitule="Toutes les tailles d'organisation"
              optionDefautSelectionnable
            />
          </div>
        </div>
      </div>
      {#if serie.length > 0}
        <div class="donnees-graphiques">
          <GraphiqueAnneau {serie} nomDeLaDonnee="tests réalisés" />
          <LegendeAnneau {serie} />
        </div>
      {:else}
        <section class="pas-assez-de-resultats">
          <div class="contenu-section">
            <IllustrationDragonPasDeResultat texteAlternatif="Pas assez de résultats" petit />
            <h3 class="fr-h4">Pas de résultat 😔</h3>
            <p>
              Nous n’avons pas encore assez de données pour afficher une comparaison fiable avec les filtres
              sélectionnés.
            </p>
            <Bouton libelle="Réinitialiser les filtres" type="tertiaire" taille="md" surClic={reinitialiseLesFiltres} />
          </div>
        </section>
      {/if}
    </div>
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../styles/responsive' as *;

  .tuiles {
    display: grid;
    gap: 24px;
    @include a-partir-de(sm) {
      grid-template-columns: 1fr 1fr 1fr;
    }
  }

  .repartition {
    display: flex;
    flex-direction: column;
    margin-top: 24px;
    padding: 1.5rem;
    border: 1px solid var(--border-default-grey);
    border-radius: 8px;
    gap: 2rem;

    @include a-partir-de(sm) {
      padding: 2rem;
    }

    h2 {
      font-size: 1.5rem;
      line-height: 2rem;
      font-weight: bold;
      margin: 0;
      @include a-partir-de(sm) {
        font-size: 1.75rem;
        line-height: 2.25rem;
      }
    }

    .description {
      color: #3a3a3a;
    }

    .donnees-graphiques {
      display: flex;
      flex-direction: column;
      flex-wrap: wrap;
      align-items: center;
      align-self: stretch;
      gap: 48px;
      padding: 3rem 0;
      @include a-partir-de(sm) {
        align-items: center;
        justify-content: space-around;
        flex-direction: row;
      }
    }

    .filtres {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;

      .champs {
        display: grid;
        gap: 1.5rem;
        grid-template-columns: 1fr;
        @include a-partir-de(sm) {
          grid-template-columns: repeat(2, 1fr);
        }
        @include a-partir-de(md) {
          grid-template-columns: repeat(3, 1fr);
        }

        .champ-filtre {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }
      }

      p {
        color: #161616;
        font-size: 1.125rem;
        font-weight: bold;
        line-height: 1.75rem;
        margin: 0;
      }
    }

    .pas-assez-de-resultats {
      margin-bottom: 3rem;
      .contenu-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
        align-items: center;
        text-align: center;
      }

      h3 {
        font-size: 1.375rem;
        line-height: 1.75rem;
        max-width: 588px;
        margin: 0;
        @include a-partir-de(sm) {
          font-size: 1.5rem;
          line-height: 2rem;
        }
      }

      p {
        font-size: 1.125rem;
        line-height: 1.75rem;
        max-width: 588px;
        margin: 0;
      }
    }
  }
</style>
