<script lang="ts">
  import { onMount } from 'svelte';

  import { utiliseProfil } from '$lib/profils/profil.store';
  import Bouton from '$lib/ui/Bouton.svelte';
  import { détecteRendu } from '$lib/utils/rendu.svelte';

  import { évènementsDuParcours } from './evenementsDuParcours';
  import ModaleRetourUtilisateurSurParcours from './ModaleRetourUtilisateurSurParcours.svelte';

  const profilStore = utiliseProfil();
  const tempsdAttenteAvantAffichageEnMs = 350;
  const tempsdAffichageAutomatiqueEnMs = 3500;
  let pageChargée = $state(false);
  let encart: HTMLElement | undefined = $state();
  let minuteurOuverture: ReturnType<typeof setTimeout> | undefined;
  let minuteurFermeture: ReturnType<typeof setTimeout> | undefined;

  const annuleMinuteursAutomatiques = () => {
    clearTimeout(minuteurOuverture);
    minuteurOuverture = undefined;
    clearTimeout(minuteurFermeture);
    minuteurFermeture = undefined;
  };

  onMount(() => {
    const surChargement = () => (pageChargée = true);
    pageChargée = document.readyState === 'complete';
    if (!pageChargée) window.addEventListener('load', surChargement, { once: true });
    return () => {
      window.removeEventListener('load', surChargement);
      annuleMinuteursAutomatiques();
    };
  });

  $effect(() => {
    if (!pageChargée || !parcoursUtilisateur) return;
    évènementsDuParcours.traitePremièreMesurePriseEnCompte(() => {
      minuteurOuverture = setTimeout(() => {
        minuteurOuverture = undefined;
        panneauOuvert = true;
        if (!estSurvolé && !encart?.contains(document.activeElement)) {
          minuteurFermeture = setTimeout(() => {
            panneauOuvert = false;
            minuteurFermeture = undefined;
          }, tempsdAffichageAutomatiqueEnMs);
        }
      }, tempsdAttenteAvantAffichageEnMs);
    });
  });

  let afficheDialogue = $state(false);

  const parcoursUtilisateur = $derived($profilStore?.parcoursSecurisation?.parcoursActuel);
  const labelParcours = $derived.by(() => {
    switch (parcoursUtilisateur) {
      case 'allégé':
        return ' Cyberdépart';
      case 'complet':
        return ' complet';
      default:
        return '';
    }
  });

  const idPanneau = 'retour-utilisateur-sur-parcours';
  let panneauOuvert = $state(false);
  let estSurvolé = false;

  const rendu = détecteRendu();

  const surEntréeSouris = () => {
    annuleMinuteursAutomatiques();
    if (!rendu.estBureau) return;
    estSurvolé = true;
    panneauOuvert = true;
  };

  const surSortieSouris = (e: MouseEvent & { currentTarget: HTMLElement }) => {
    estSurvolé = false;
    if (rendu.estBureau && !e.currentTarget.querySelector(':focus-visible')) panneauOuvert = false;
  };

  const surEntréeFocus = (e: FocusEvent) => {
    annuleMinuteursAutomatiques();
    if (rendu.estBureau && e.target instanceof HTMLElement && e.target.matches(':focus-visible')) panneauOuvert = true;
  };

  const surSortieFocus = (e: FocusEvent & { currentTarget: HTMLElement }) => {
    if (rendu.estBureau && !estSurvolé && !e.currentTarget.contains(e.relatedTarget as Node | null))
      panneauOuvert = false;
  };

  const surToucheEnfoncée = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      annuleMinuteursAutomatiques();
      panneauOuvert = false;
    }
  };
</script>

<svelte:window onkeydown={surToucheEnfoncée} />

<aside
  bind:this={encart}
  class="retour-utilisateur-sur-parcours"
  aria-label="Votre avis"
  onmouseenter={surEntréeSouris}
  onmouseleave={surSortieSouris}
  onfocusin={surEntréeFocus}
  onfocusout={surSortieFocus}
>
  <button
    class="onglet"
    type="button"
    aria-expanded={panneauOuvert}
    aria-controls={idPanneau}
    onclick={() => {
      annuleMinuteursAutomatiques();
      panneauOuvert = !panneauOuvert;
    }}
  >
    <span class="illustration">
      <img src="/assets/images/dragon-coeur.svg" alt="" width="52" height="60" />
    </span>
    <span class="libelle"><span class="texte-pivote">Je donne mon avis</span></span>
  </button>

  <div id={idPanneau} class={['conteneur-panneau', { ouvert: panneauOuvert }]}>
    <div class="rognage">
      <div class={['panneau', parcoursUtilisateur]}>
        <h2 class="fr-h6">Que pensez-vous du parcours{labelParcours}&#8239;?</h2>
        <p class="texte-detail-sm">Votre retour peut rendre ce parcours plus utile à tous 🙏.</p>
        <Bouton
          libelle="Partager mon ressenti"
          type="primaire"
          taille="md"
          surClic={() => {
            annuleMinuteursAutomatiques();
            afficheDialogue = true;
          }}
        />
      </div>
    </div>
  </div>
</aside>
<ModaleRetourUtilisateurSurParcours bind:estOuverte={afficheDialogue} typeDeRetour="spontané" />

<style lang="scss">
  @use '../../styles/responsive' as *;

  .retour-utilisateur-sur-parcours {
    display: flex;
    align-items: stretch;
    box-shadow: 0 6px 18px 0 rgba(0, 0, 18, 0.16);
    border-radius: 0.5rem 0 0 0.5rem;
    background-color: var(--background-default-grey);
    position: fixed;
    right: 0;
    top: 13rem;
    max-width: 100vw;
    z-index: calc(var(--centre-aide-z-index) + 2);

    .onglet {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      width: 3rem;
      padding: 0;
      border: none;
      border-radius: 0.5rem 0 0 0.5rem;
      background-color: var(--background-default-grey);
      cursor: pointer;

      &:hover {
        background-color: var(--controle-segmente-fond-hover);
      }

      &:active {
        background-color: var(--controle-segmente-fond-clique);
      }

      &:focus-visible {
        outline: 2px solid var(--bleu-contour-mis-en-valeur);
        outline-offset: 2px;
      }

      @include a-partir-de(lg) {
        cursor: default;

        &:hover,
        &:active {
          background-color: var(--background-default-grey);
        }
      }

      .illustration {
        display: block;
        height: 3.5rem;
        overflow: hidden;
        border-top-left-radius: 0.5rem;
        background-color: var(--green-bourgeon-975-75);

        img {
          display: block;
          margin-left: 0.25rem;
          margin-top: 0.125rem;
          max-width: none;
        }
      }

      .libelle {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
        padding: 0.75rem 0.625rem 0.75rem 0.75rem;
      }

      .texte-pivote {
        color: var(--text-label-grey);
        font-size: 0.875rem;
        font-weight: 700;
        line-height: 1.5rem;
        white-space: nowrap;
        writing-mode: vertical-rl;
      }
    }

    .conteneur-panneau {
      display: grid;
      grid-template-columns: 0fr;
      opacity: 0;
      visibility: hidden;
      transition:
        grid-template-columns 400ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 250ms ease-out,
        visibility 0s linear 400ms;

      &.ouvert {
        grid-template-columns: 1fr;
        opacity: 1;
        visibility: visible;
        transition:
          grid-template-columns 400ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 250ms ease-out 100ms,
          visibility 0s;
      }

      @media (prefers-reduced-motion: reduce) {
        &,
        &.ouvert {
          transition: none;
        }
      }

      .rognage {
        min-width: 0;
        overflow: hidden;
      }

      .panneau {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
        max-width: calc(100vw - 3rem);
        padding: 1.25rem;
        border-left: 1px solid var(--border-default-grey);
        box-sizing: border-box;

        &.allégé {
          width: 16.8rem;
        }

        &.complet {
          width: 15.1rem;
        }

        h2 {
          color: var(--text-title-grey);
          margin: 0;
        }

        p {
          color: var(--text-default-grey);
          margin: 0 0 0.5rem;
        }
      }
    }
  }
</style>
