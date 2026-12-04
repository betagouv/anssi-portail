<script lang="ts">
  import axios from '@anssi-portail/axios';

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import ClientConnecté from '$lib/ClientConnecte.svelte';
  import CelluleExigenceNis2 from '$lib/nis2/tableaux/CelluleExigenceNis2.svelte';
  import InterlocuteursParcoursSecurisation from '$lib/parcours-securisation/InterlocuteursParcoursSecurisation.svelte';
  import type { Mesure } from '$lib/parcours-securisation/mesures/mesure';
  import RetourUtilisateurSurParcours from '$lib/parcours-securisation/RetourUtilisateurSurParcours.svelte';
  import { profilStore, type Profil } from '$lib/stores/profil.store';
  import Page404 from '$lib/ui/404.svelte';
  import Accordeon from '$lib/ui/Accordeon.svelte';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Heros from '$lib/ui/Heros.svelte';
  import RetourUtilisateurSurContenu from '$lib/ui/RetourUtilisateurSurContenu.svelte';

  import type { PageProps } from './$types';
  import BoiteAOutils from './boite-a-outils/BoiteAOutils.svelte';
  import CartesLiensProcédures from './CartesLiensProcedures.svelte';
  import PriseEnCompteMesure from './PriseEnCompteMesure.svelte';

  const { params }: PageProps = $props();
  let indexOngletActif: 0 | 1 = $state(0);
  let divConteneur: HTMLElement | undefined = $state();

  const chargeMesure = async (id: string) => (await axios.get<Mesure>(`/api/mesures/${id}`)).data;

  const groupeLesExigences = (exigences: Mesure['exigences']) =>
    Object.groupBy(
      exigences.toSorted((a, b) => a.objectifSecurite.localeCompare(b.objectifSecurite, 'fr', { sensitivity: 'base' })),
      ({ objectifSecurite }) => objectifSecurite
    );
  const fabriquePropriétésFilArianeMesure = (
    mesure: Mesure,
    parcoursActuel: Profil['parcoursSecurisation']['parcoursActuel'] | undefined
  ): PropriétésFilAriane => ({
    parents: [
      {
        nom: 'Protéger mon organisation',
        lien: parcoursActuel === 'allégé' ? `/modules/${mesure.idModule}` : '/parcours-complet',
      },
      // Pas de sous-branche en parcours allégé.
      ...(parcoursActuel === 'allégé' ? [] : [{ nom: mesure.nomModule, lien: `/modules/${mesure.idModule}` }]),
    ],
    feuille: mesure.phraseAccroche || mesure.titre,
  });

  const surSélectionProcédure = () => {
    indexOngletActif = 1;
    divConteneur?.scrollIntoView({ behavior: 'smooth' });
  };
</script>

<div id="mesure">
  {#key params.id}
    <ClientConnecté surProfilChargé={() => (indexOngletActif = 0)}>
      {#await chargeMesure(params.id)}
        <dsfr-container>Chargement... </dsfr-container>
      {:then mesure}
        {#if mesure}
          <Heros
            description={mesure.phraseAccroche ? mesure.titre : ''}
            illustrationSource="/assets/images/parcours-securisation/mesure-{mesure.id}.avif"
            illustrationAlt=""
            format="details"
            titre={mesure.phraseAccroche || mesure.titre}
            theme="clair"
            propriétésFilAriane={fabriquePropriétésFilArianeMesure(
              mesure,
              $profilStore?.parcoursSecurisation.parcoursActuel
            )}
          />

          <dsfr-container bind:this={divConteneur}>
            <div class="article">
              <div class="prise-en-compte">
                <PriseEnCompteMesure {mesure} />
              </div>
              <div class="contenu-principal">
                <dsfr-tabs
                  tabs={enPropriétéWebC([
                    {
                      id: 'presentation-mesure',
                      label: 'Présentation mesure',
                    },
                    {
                      id: 'boite-à-outils',
                      label: 'Boîte à outils',
                    },
                  ])}
                  active-tab-index={indexOngletActif}
                  ontabchanged={(e: CustomEvent) => (indexOngletActif = e.detail.index)}
                >
                  <div slot="panel-1">
                    <div class="contenu-section">
                      <h2>Présentation</h2>
                      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                      {@html aseptiseHtml(mesure.explications)}
                    </div>

                    <div class="contenu-section">
                      <h2>Les risques évités</h2>
                      <ul class="risques-list">
                        {#each mesure.risques as risque (risque.libelle)}
                          <li>
                            <strong>{risque.libelle}&nbsp;:</strong>
                            {risque.description}
                          </li>
                        {/each}
                      </ul>
                    </div>

                    <div class="contenu-section priorites">
                      <h2><lab-anssi-icone nom="arrow-right-line"></lab-anssi-icone>À faire en priorité</h2>
                      <div>
                        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                        <p>{@html aseptiseHtml(mesure.actionPrioritaire)}</p>
                      </div>
                      {#if mesure.actionFacileAFaire}
                        <dsfr-highlight size="md" text="slot">
                          <h3 class="fr-h5" slot="title">Bonne nouvelle&#8239;!</h3>
                          <p slot="text">{mesure.actionFacileAFaire}</p>
                        </dsfr-highlight>
                      {/if}
                      <CartesLiensProcédures {mesure} {surSélectionProcédure} />
                    </div>
                    {#if mesure.liens.length > 0}
                      <div class="liens">
                        <p class="texte-article-lg">Fiche Pratique</p>
                        {#each mesure.liens as lien (lien.libelle)}
                          <msc-lien href={lien.url} libelle={lien.libelle}></msc-lien>
                        {/each}
                      </div>
                    {/if}
                  </div>
                  <div class="boite-a-outils" slot="panel-2">
                    <BoiteAOutils {mesure} />
                  </div>
                </dsfr-tabs>

                <div class="contenu-section avis-utilisateur">
                  <div class="retour-utilisateur">
                    <RetourUtilisateurSurContenu identifiantCible={mesure.id} typeDeRetour="mesure" />
                  </div>
                  <div class="section-aide recyf">
                    <p>
                      Les mesures proposées sur MesServicesCyber sont inspirées du Référentiel Cyber France (ReCyF).
                      Simplifiées et accompagnées d’explications pédagogiques, elles contribuent à faciliter les efforts
                      de sécurisation de toutes les organisations, notamment celles concernées par la directive NIS2.
                    </p>
                    <p>Pour approfondir, consultez la ou les exigences ReCyF/NIS2 dont est inspirée cette mesure.</p>
                    {#each Object.entries(groupeLesExigences(mesure.exigences)) as [objectif, exigences], index (index)}
                      <Accordeon libelle={objectif}>
                        {#each exigences as exigence (exigence.reference)}
                          <CelluleExigenceNis2 {exigence} />
                          <hr />
                        {/each}
                      </Accordeon>
                    {/each}
                  </div>
                </div>
              </div>
            </div>
          </dsfr-container>
          <InterlocuteursParcoursSecurisation />
          <RetourUtilisateurSurParcours />
        {/if}
      {:catch}
        <Page404 />
      {/await}
    </ClientConnecté>
  {/key}
</div>

<style lang="scss">
  @use '../../../../styles/responsive' as *;
  @use '../../../../styles/grille' as *;

  :where(#mesure) * {
    box-sizing: border-box;
  }

  dsfr-container {
    padding-block: 2rem 3.5rem;

    @include a-partir-de(md) {
      padding-top: 1rem;
    }

    @include a-partir-de(lg) {
      padding-top: 1.5rem;
    }
  }

  .article {
    @include a-partir-de(md) {
      display: grid;
      grid-template-columns: auto taille-pour-colonnes(4);
    }
    @include a-partir-de(lg) {
      grid-template-columns: auto taille-pour-colonnes(3);
    }

    .prise-en-compte {
      order: 2;
    }
  }

  .contenu-section {
    margin-bottom: 2rem;

    ul {
      padding-left: 1.75rem;
    }

    &.priorites {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      padding: 2rem;
      background-color: var(--background-alt-blue-cumulus);
      border-radius: 6px;
      margin-bottom: 0;
      h2 {
        margin: 0;

        lab-anssi-icone {
          margin-right: 0.5rem;
        }
      }

      h3 {
        margin: 0 0 0.5rem;
      }

      p {
        margin: 0;
      }
    }

    .section-aide {
      margin-bottom: 3rem;

      hr {
        margin-block: 1rem;
        height: 1px;
        border: 0;
        background-color: var(--border-default-grey);
        &:last-of-type {
          display: none;
        }
      }
    }

    .retour-utilisateur {
      margin-bottom: 3rem;
    }

    .recyf > p {
      margin-bottom: 1.5rem;
    }
  }

  dsfr-tabs {
    margin-bottom: 1rem;
  }

  .liens {
    padding-top: 1.5rem;
    .texte-article-lg {
      font-weight: bold;
      color: var(--text-title-grey);
    }
  }

  .boite-a-outils {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    padding-top: 1rem;
  }
</style>
