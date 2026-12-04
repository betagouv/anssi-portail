<script lang="ts">
  import type { NiveauMaturite } from '$msc/niveaux-maturite/NiveauxMaturite.type';

  interface Props {
    niveauSelectionne: NiveauMaturite;
  }

  let { niveauSelectionne }: Props = $props();
</script>

<div class="illustration">
  <img
    src="/assets/images/test-maturite/niveaux/{niveauSelectionne.id}.svg"
    alt={`Illustration niveau ${niveauSelectionne.label}`}
  />
</div>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;

  .illustration {
    margin-top: 24px;
    position: relative;
    display: flex;
    flex-direction: column-reverse;
    align-items: center;

    &:nth-of-type(2) {
      display: none;
      @include a-partir-de(xs2) {
        display: flex;
      }
    }

    &:nth-of-type(n + 3) {
      display: none;
      @include a-partir-de(sm) {
        display: flex;
      }
    }

    &:after {
      content: '';
      position: absolute;
      z-index: 0;
      bottom: 13px;
      left: 0;
      right: 0;
      border: 1px solid #000091;
    }

    img {
      flex: 0;
      z-index: 2;
      height: 220px;
    }
  }
</style>
