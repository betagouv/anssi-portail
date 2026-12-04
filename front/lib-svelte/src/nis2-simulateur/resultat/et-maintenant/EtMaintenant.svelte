<script lang="ts">
  import ContenuRégulé from './ContenuRegule.svelte';
</script>

<dsfr-container class="fond-cafe-creme">
  <div class="et-maintenant">
    <h2>Et <span class="point-interrogation">maintenant&#8239;?</span></h2>
    <ContenuRégulé />
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../../assets/styles/responsive' as *;
  @use '../../../../../assets/styles/grille' as *;

  dsfr-container {
    display: block;
    width: 100vw;
    margin-left: calc(50% - 50vw);
    margin-right: calc(50% - 50vw);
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
  }
</style>
