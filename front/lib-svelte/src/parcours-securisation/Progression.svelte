<script lang="ts">
  import { cubicInOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';

  import Infobulle from '@ui/Infobulle.svelte';

  interface Props {
    actuel: number;
    max: number;
    cible?: number;
    mode?: 'compact' | 'reactif' | 'sans-titre';
    taille?: 'sm' | 'md';
    libelle?: string;
    anime?: boolean;
  }

  const {
    actuel,
    max,
    cible,
    mode = 'reactif',
    libelle = 'Progression',
    anime = false,
    taille = 'md',
  }: Props = $props();

  const avancement = $derived(new Tween(actuel - (anime ? 1 : 0), { easing: cubicInOut, duration: 2000 }));

  $effect(() => {
    avancement.target = actuel;
  });

  let barre: HTMLElement;
  $effect(() => {
    barre.style.setProperty('--largeur-actuelle', `${Math.min((actuel / max) * 100, 100)}%`);
    if (cible) {
      barre.style.setProperty('--position-cible', `${Math.min((cible / max) * 100, 100)}%`);
    }
  });
</script>

<div class={[mode, 'progression']}>
  {#if mode !== 'sans-titre'}
    <p class="texte-standard-md libelle">{libelle}</p>
    <span class="texte-standard-md avancement">{actuel}&nbsp;/&nbsp;{max}</span>
  {/if}
  <div class={['barre', taille]} bind:this={barre}>
    <progress class="barre-actuelle" value={avancement.current} {max} aria-label={libelle}>
      {avancement.current}
    </progress>
    {#if cible}
      {#if actuel < cible}
        <div class="badge-recompense">
          <div class="badge-infobulle">
            <Infobulle contenu="Validez des actions pour accéder à votre Cyberdépart" id="badge-infobulle">
              <span class="zone-survol"></span>
            </Infobulle>
          </div>
        </div>
      {:else}
        <div class="badge-recompense actif"></div>
      {/if}
    {/if}
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  .progression {
    display: grid;
    gap: 1rem;
    grid-template-areas:
      'titre libelle'
      'barre barre';
    grid-template-columns: min-content auto;
    align-items: center;

    &.compact {
      grid-template-columns: auto min-content;
    }

    &.sans-titre {
      grid-template-areas: 'barre libelle';
      grid-template-columns: minmax(0, 384px) max-content;

      .avancement {
        white-space: nowrap;
      }

      .barre {
        width: 100%;
        min-width: 0;
      }
    }

    &.reactif {
      @include a-partir-de(md) {
        grid-template-areas: 'titre barre libelle';
        grid-template-columns: min-content 384px auto;
      }
    }

    .texte-standard-md {
      color: var(--text-title-grey);
      margin: 0;
    }

    .libelle {
      grid-area: titre;
      font-weight: 700;
    }

    .avancement {
      grid-area: libelle;
      font-weight: normal;
    }

    span {
      margin: 0;
    }

    .barre {
      grid-area: barre;
      position: relative;
      max-width: 384px;
      display: flex;
      flex-direction: column;

      &.md {
        height: 12px;
      }
      &.sm {
        height: 8px;
      }

      .barre-actuelle {
        background-color: var(--background-contrast-grey);
        border: none;
        border-radius: 999px;
        overflow: hidden;
        flex: 1;
        min-height: 0;
        width: 100%;

        &::-webkit-progress-bar {
          background: var(--background-contrast-grey);
          border-radius: 999px;
        }

        &::-webkit-progress-value {
          background: linear-gradient(90deg, var(--green-emeraude-850-200) 0%, var(--green-emeraude-main-632) 100%);
          border-radius: 999px;
        }

        &::-moz-progress-bar {
          background: linear-gradient(90deg, var(--green-emeraude-850-200) 0%, var(--green-emeraude-main-632) 100%);
          border-radius: 999px;
        }
      }

      .badge-recompense {
        height: 32px;
        width: 32px;
        position: absolute;
        top: -10px;
        left: calc(var(--position-cible) - 16px);
        border-radius: 32px;
        background-color: white;
        box-shadow: 0 2px 6px 0 rgba(0, 0, 18, 0.16);

        &::before {
          content: '';
          display: block;
          width: 100%;
          height: 100%;
          background-color: var(--text-disabled-grey);
          mask: url('/assets/icones/icone-recompense.svg') no-repeat center;
        }

        &.actif::before {
          background-color: var(--background-flat-success);
        }

        .badge-infobulle {
          display: block;
          position: absolute;
          top: -16px;
          left: 16px;
        }

        .zone-survol {
          position: absolute;
          top: -4px;
          left: -16px;
          height: 32px;
          width: 32px;
        }
      }
    }
  }
</style>
