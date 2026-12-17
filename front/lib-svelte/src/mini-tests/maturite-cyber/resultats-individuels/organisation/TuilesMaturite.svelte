<script lang="ts">
  import { niveauxMaturite } from '@niveaux-maturite/NiveauxMaturite.donnees';
  import type { NiveauMaturite } from '@niveaux-maturite/NiveauxMaturite.type';

  interface Props {
    niveauCourant: NiveauMaturite;
    defilementAutomatique?: boolean;
    urlBase?: string;
  }

  let { niveauCourant, defilementAutomatique = true, urlBase = '' }: Props = $props();
  let conteneur: HTMLDivElement | undefined = $state();
  let glissement: { idPointeur: number; origineX: number; défilementInitial: number } | undefined = $state();

  const indexNiveauCourant = $derived(niveauxMaturite.findIndex((niveau) => niveau.id === niveauCourant.id));

  function commenceGlissement(événement: PointerEvent & { currentTarget: HTMLDivElement }) {
    const carrousel = événement.currentTarget;
    if (événement.pointerType !== 'mouse' || événement.button !== 0 || carrousel.scrollWidth <= carrousel.clientWidth) {
      return;
    }

    événement.preventDefault();
    carrousel.setPointerCapture(événement.pointerId);
    glissement = {
      idPointeur: événement.pointerId,
      origineX: événement.clientX,
      défilementInitial: carrousel.scrollLeft,
    };
  }

  function déplaceCarrousel(événement: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (glissement?.idPointeur !== événement.pointerId) return;
    événement.currentTarget.scrollTo({
      left: glissement.défilementInitial + glissement.origineX - événement.clientX,
      behavior: 'instant',
    });
  }

  $effect(() => {
    const carrousel = conteneur;
    const tuileCourante = carrousel?.querySelectorAll<HTMLDivElement>('.tuile-niveau')[indexNiveauCourant];
    if (!carrousel || !tuileCourante) return;

    if (defilementAutomatique) {
      tuileCourante.scrollIntoView({ block: 'center', inline: 'center' });
    }

    const observeLargeur = new ResizeObserver(() => {
      carrousel.scrollTo({
        left: tuileCourante.offsetLeft + (tuileCourante.offsetWidth - carrousel.clientWidth) / 2,
        behavior: 'instant',
      });
    });
    observeLargeur.observe(carrousel);
    return () => observeLargeur.disconnect();
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (Permet de faire défiler la région au clavier.) -->
<div
  class="tuiles-niveau"
  class:glissement-en-cours={!!glissement}
  role="region"
  aria-label="Niveaux de maturité"
  tabindex="0"
  bind:this={conteneur}
  onpointerdown={commenceGlissement}
  onpointermove={déplaceCarrousel}
  onlostpointercapture={(événement) => {
    if (glissement?.idPointeur === événement.pointerId) glissement = undefined;
  }}
>
  {#each niveauxMaturite as niveau, index (index)}
    <div
      class="tuile-niveau"
      class:actif={index < indexNiveauCourant}
      class:courant={index === indexNiveauCourant}
      class:inactif={index > indexNiveauCourant}
    >
      <span>{`${niveau.label} (${index + 1}/5)`}</span>
      <img
        class="plante"
        src="{urlBase}/assets/images/test-maturite/niveaux/{niveau.id}.svg"
        alt="Niveau de maturité"
        draggable="false"
      />
      <img
        alt=""
        src="{urlBase}/assets/images/coche-ronde{index > indexNiveauCourant ? '-inactive' : `-active`}.svg"
        draggable="false"
      />
    </div>
  {/each}
</div>

<style lang="scss">
  @use '../../../../../../assets/styles/responsive' as *;

  .tuiles-niveau {
    --largeur-tuile: 12rem;
    display: flex;
    gap: 24px;
    padding-top: 0.25rem;
    padding-bottom: 1rem;
    padding-inline: max(4px, calc((100% - var(--largeur-tuile)) / 2));
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    position: relative;

    @media (any-pointer: fine) {
      cursor: grab;
    }

    &.glissement-en-cours {
      cursor: grabbing;
      scroll-snap-type: none;
      user-select: none;
    }

    @include a-partir-de(lg) {
      contain: inline-size;
      gap: 16px;
    }

    .tuile-niveau {
      scroll-snap-align: center;

      border: 1px solid var(--border-default-grey);
      border-radius: 8px;
      padding: 16px;
      background: #f6f6f6;
      flex: 0 0 var(--largeur-tuile);
      width: var(--largeur-tuile);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      position: relative;

      .plante {
        z-index: 2;
        height: 10rem;
      }

      &.inactif {
        img {
          filter: grayscale(100%);
        }
        &:before {
          border-color: var(--border-plain-grey);
        }
      }

      &.actif {
        background: white;
      }

      &.courant {
        border-color: transparent;
        border-radius: 0;
        background: var(--blue-france-975-75);

        &:after {
          content: '';
          display: block;
          position: absolute;
          top: -4px;
          bottom: -4px;
          left: -4px;
          right: -4px;
          border-radius: 8px;
          border: 3px solid var(--blue-france-main-525);
        }

        span {
          font-weight: bold;
        }
      }

      &:before {
        content: '';
        position: absolute;
        z-index: 0;
        bottom: 65px;
        border: 2px solid var(--border-plain-blue-france);
        left: 0;
        right: 0;
      }
    }
  }
</style>
