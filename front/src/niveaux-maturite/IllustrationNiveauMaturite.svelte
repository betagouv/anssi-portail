<script lang="ts">
  import type { NiveauMaturite } from './NiveauxMaturite.type';

  interface Props {
    niveauSelectionne: NiveauMaturite;
  }

  let { niveauSelectionne }: Props = $props();
</script>

<div class="illustration">
  <img
    src="/assets/images/test-maturite/niveaux/{niveauSelectionne.id}.svg"
    alt={`Niveau ${niveauSelectionne.label}`}
  />
</div>

<style>
  .illustration {
    margin-top: 24px;
    position: relative;
    display: flex;
    flex-direction: column-reverse;
    align-items: center;
  }

  .illustration::after {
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
</style>
