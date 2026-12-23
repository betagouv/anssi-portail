<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnees.svelte';
  import Lien from '@ui/Lien.svelte';

  type Props = {
    children: Snippet;
    titrePage?: string;
    promotionParcours: 'allégé' | 'complet';
    urlBase: string;
    mode?: 'autonome';
  };

  const { children, titrePage, promotionParcours, mode, urlBase }: Props = $props();
  let conteneurRésultat: HTMLElement;

  let pageSource: string = $state('');

  onMount(() => {
    pageSource = `${mode === 'autonome' ? window.location.origin : ''}${window.location.pathname}-resultat`;

    const cadreDéfilement = requestAnimationFrame(() => {
      if (mode === 'autonome') {
        conteneurRésultat.scrollIntoView({ behavior: 'instant', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    return () => cancelAnimationFrame(cadreDéfilement);
  });

  const titre = $derived(
    promotionParcours === 'allégé'
      ? '12 mesures simples pour protéger votre organisation contre les cyber\u00ADattaques'
      : 'Renforcez gratuitement la cyber\u00ADsécurité de votre organisation'
  );

  const actionParcours = $derived(
    promotionParcours === 'allégé'
      ? { libellé: 'Se lancer en 12 mesures', lien: `${urlBase}/modules/1?pageSource=${pageSource}` }
      : { libellé: 'Rejoindre le programme complet', lien: `${urlBase}/parcours-complet?pageSource=${pageSource}` }
  );
  const lienEnSavoirPlus = $derived(
    promotionParcours === 'allégé' ? `${urlBase}/parcours-cyberdepart` : `${urlBase}/parcours-securisation-complet`
  );
</script>

{#snippet caractéristiquesParcoursAllégé()}
  <li><strong>Rapide</strong> à mettre en place</li>
  <li><strong>Pédagogique&nbsp;:</strong> on vulgarise la cyber pour vous</li>
  <li><strong>Pratico-pratique&nbsp;:</strong> des outils pour vous aider</li>
  <li><strong>Validez votre Cyberdépart</strong></li>
{/snippet}

{#snippet caractéristiquesParcoursComplet()}
  <li>58 mesures pour vous protéger des 5 risques cyber les plus courants</li>
  <li>Basées sur le Référentiel Cyber France (ReCyF)</li>
  <li>Accompagnées d'explications pédagogiques et d’outils prêts à l’emploi</li>
  <li>Suivez votre progression et partagez vos résultats</li>
{/snippet}

<div class="dsfr-container" bind:this={conteneurRésultat}>
  {#if titrePage}
    <h1 class="seo-only">{titrePage}</h1>
  {/if}
  <div class="conteneur">
    <div class="encart-resultat">
      {@render children()}
    </div>

    <div class="et-maintenant">
      <h2 class="fr-h5">Et maintenant&#8239;?</h2>

      <h3>{titre}</h3>
      <BadgeOrganisationsAccompagnées {urlBase} />

      {#if promotionParcours === 'allégé'}
        <ul class="liste-allege">
          {@render caractéristiquesParcoursAllégé()}
        </ul>
      {:else}
        <ul class="liste-complet">
          {@render caractéristiquesParcoursComplet()}
        </ul>
      {/if}

      <div class="actions">
        <Lien
          apparence="bouton"
          href={actionParcours.lien}
          libelle={actionParcours.libellé}
          taille="md"
          iconeADroite
          icone="arrow-right-circle-line"
          type="primaire"
        />
        <Lien
          apparence="bouton"
          href={lienEnSavoirPlus}
          libelle="En savoir plus"
          taille="md"
          type="tertiaire-sans-bordure"
        />
      </div>
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .dsfr-container {
    .conteneur {
      margin-bottom: 0;
      display: flex;
      flex-direction: column;
      gap: 2.5rem;

      padding: 2rem 1rem;
      background-color: var(--yellow-moutarde-975, #fef5e8);

      @include a-partir-de(md) {
        padding: 2rem 2rem;
      }

      @include a-partir-de(lg) {
        flex-direction: row;
      }

      .encart-resultat {
        background: var(--Couleurs-Decisions-Background-_background-default-grey, #fff);
        box-shadow: 0 2px 6px 0 rgba(0, 0, 18, 0.16);
        padding: 2rem 1rem;

        @include a-partir-de(md) {
          padding: 2rem;
        }

        @include a-partir-de(lg) {
          flex: 0.85;
        }
      }

      .et-maintenant {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;

        @include a-partir-de(lg) {
          flex: 1;
        }

        h2 {
          margin: 0;
          color: var(--text-title-blue-france, #000091);
          &::before {
            content: '👉 ' / '';
          }
        }

        h3 {
          margin: 0;
        }

        ul {
          margin-top: 0;
          padding-left: 0;
          list-style: none;

          li {
            position: relative;
            padding-left: 1.5rem;

            &:not(:last-child) {
              margin-bottom: 1rem;
            }

            &::before {
              position: absolute;
              left: 0;
            }
          }

          &.liste-allege > li {
            &:nth-child(1)::before {
              content: '⚡';
            }

            &:nth-child(2)::before {
              content: '💡';
            }

            &:nth-child(3)::before {
              content: '✅';
            }

            &:nth-child(4)::before {
              content: '🏆';
            }
          }

          &.liste-complet > li {
            &:nth-child(1)::before {
              content: '⚡';
            }

            &:nth-child(2)::before {
              content: '✅';
            }

            &:nth-child(3)::before {
              content: '⚙️';
            }

            &:nth-child(4)::before {
              content: '📈';
            }
          }
        }

        .actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;

          @include a-partir-de(sm) {
            flex-direction: row;
          }
        }
      }
    }
  }
</style>
