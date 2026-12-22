<script lang="ts">
  import DsfrTag from '@lab-anssi/ui-kit/dsfr/DsfrTag.svelte';

  import RésultatMiniTest from '@mini-tests/resultat-mini-test/ResultatMiniTest.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';

  import PartageTest from '../PartageTest.svelte';
  import CarteRisqueExposition from './CarteRisqueExposition.svelte';
  import type { MenaceEvaluee } from './expositionCyberattaques';

  const { menaces, mode, urlBase = '' }: { menaces: MenaceEvaluee[]; mode?: 'autonome'; urlBase?: string } = $props();
  const idÉvaluation = $props.id();
  const ancreRisque = (id: MenaceEvaluee['id']) => `${idÉvaluation}-risque-${id}`;
</script>

{#if mode === 'autonome'}
  <div class="entete">
    <dsfr-container>
      <EnteteAutonome {urlBase} />
    </dsfr-container>
    {@render conteneur()}
  </div>
{:else}
  {@render conteneur()}
{/if}

{#snippet conteneur()}
  <RésultatMiniTest
    titrePage="Résultat du test d’exposition aux cyber&shy;attaques"
    promotionParcours="allégé"
    {mode}
    {urlBase}
  >
    <div class="conteneur-score">
      <img src={`${urlBase}/assets/images/attention.svg`} alt="" />
      <h2 class="fr-h6">Votre organisation présente des facteurs d'exposition aux cyber&shy;attaques</h2>
      <div class="badges">
        {#each menaces as menace (menace.id)}
          <DsfrTag
            label={menace.nom}
            size="sm"
            type="clickable"
            accent="pink-macaron"
            href={`#${ancreRisque(menace.id)}`}
          ></DsfrTag>
        {/each}
      </div>
    </div>
  </RésultatMiniTest>
  <dsfr-container class="conteneur">
    <div class="résultats">
      <h2 class="fr-h4">Détail des risques</h2>
      <div class="grille-cartes">
        {#each menaces as menace (menace.id)}
          <CarteRisqueExposition ancre={ancreRisque(menace.id)} {menace} {urlBase} />
        {/each}
      </div>
    </div>
  </dsfr-container>
{/snippet}

{#if mode !== 'autonome'}
  <PartageTest
    cheminPartagé="/exposition"
    sujetMail="Mon organisation est-elle exposée aux cyberattaques&#8239;?"
    typeDeRetour="exposition"
  />
{/if}

<dsfr-container class="note-source">
  <p class="texte-mention-xs">
    Sources&nbsp;: Panorama de la cyber&shy;menace 2025 — ANSSI (CERTFR-2026-CTI-002)&#8239;; Rapport d'activité 2025 —
    Cybermalveillance.gouv.fr (GIP ACYMA), fondé sur les signalements et demandes d'assistance de professionnels reçus
    en 2025.<br />
    <br />
    Cette évaluation mesure des facteurs d'exposition et de sinistralité observée, non une prédiction de la probabilité d'incident
    — laquelle dépend aussi de votre niveau de maturité cyber (sécurisation, sauvegardes, sensibilisation des équipes, etc.),
    non mesuré ici.
  </p>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use '../../../../assets/styles/grille' as *;

  .conteneur-score {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    align-items: center;
    text-align: center;

    @include a-partir-de(lg) {
      height: 100%;
      justify-content: center;
    }

    h2 {
      color: var(--text-default-warning, #b34000);
      margin-bottom: 0.5rem;
    }

    .badges {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      align-items: center;

      @include a-partir-de(sm) {
        text-wrap: nowrap;
        flex-wrap: wrap;
        justify-content: center;
        flex-direction: row;
      }
    }
  }

  dsfr-container {
    &.conteneur {
      display: block;
      margin-top: 2rem;
      margin-bottom: 2rem;
    }
  }

  .résultats {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    h2 {
      margin-bottom: 0;
    }

    .grille-cartes {
      display: grid;
      gap: 1.5rem;
      grid-template-columns: minmax(0, 1fr);

      @include a-partir-de(md) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      @include a-partir-de(lg) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  }

  .note-source {
    background-color: var(--background-alt-grey);
    padding: 1.5rem 0;

    p {
      margin: 0;
    }
  }

  .entete {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
</style>
