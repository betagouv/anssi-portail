<script lang="ts">
  import type { RégulationEntité } from '../../../../../../back/src/metier/nis2-simulateur/RegulationEntite.valeurs';
  import ContenuNonRégulé from './ContenuNonRegule.svelte';
  import ContenuRégulé from './ContenuRegule.svelte';

  type Props = {
    niveauDeRégulation: RégulationEntité;
  };

  const { niveauDeRégulation }: Props = $props();
</script>

<div class="dsfr-container fond-cafe-creme">
  <div class={['et-maintenant', { regule: niveauDeRégulation === 'Regule' }]}>
    <h2>Et <span class="point-interrogation">maintenant&#8239;?</span></h2>
    {#if niveauDeRégulation === 'Regule'}
      <ContenuRégulé />
    {:else}
      <ContenuNonRégulé />
    {/if}
  </div>
</div>

<style lang="scss">
  @use '../../../../../assets/styles/responsive' as *;
  @use '../../../../../assets/styles/grille' as *;

  .dsfr-container {
    width: 100vw;
    margin-inline: calc(50% - 50vw);

    @media (min-width: 78em) {
      padding-inline: max(1.5rem, calc((100vw - 75rem) / 2));
    }
  }

  .et-maintenant {
    box-sizing: border-box;
    padding: 3rem taille-pour-colonnes(1);

    display: flex;
    flex-direction: column;
    gap: 3rem;
    margin: auto;
    max-width: taille-pour-colonnes(12);

    @include a-partir-de(lg) {
      max-width: taille-pour-colonnes(8);
    }

    h2 {
      color: var(--text-title-blue-france);
      margin-bottom: 0;
      font-size: 2rem;
      line-height: 2.5rem;

      &::before {
        content: '👉 ' / '';
      }

      .point-interrogation {
        position: relative;
        display: inline-block;

        &::after {
          content: '';
          position: absolute;
          top: -0.75rem;
          left: 6.1em;
          width: 32px;
          height: 32px;
          background: url('/assets/images/decoration-point-interrogation.svg') no-repeat center;
          pointer-events: none;
        }
      }
    }

    &:not(.regule) {
      max-width: min(100%, 762px);

      @include a-partir-de(lg) {
        max-width: min(taille-pour-colonnes(8), 762px);
      }
    }
  }
</style>
