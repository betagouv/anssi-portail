<script lang="ts">
  interface Props {
    variante: 'mobile' | 'bureau';
    filtreActif: boolean;
  }

  let { variante, filtreActif }: Props = $props();
</script>

<div class={{ bureau: variante === 'bureau' }}>
  {#if filtreActif}
    <img src="/assets/images/icone-filtre-plein.svg" width="16" height="16" alt="" />
  {:else}
    <img src="/assets/images/icone-filtre-vide.svg" width="16" height="16" alt="" />
  {/if}
  <span>
    Filtres{#if filtreActif}<span class="sr-only"> (filtres actifs)</span>{/if}
  </span>
  {#if variante === 'mobile'}
    <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
  {/if}
</div>

<style>
  div {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 8px;
  }

  div > span {
    flex-grow: 1;
  }

  :global(details[open]) .chevron {
    transform: rotate(180deg);
  }

  .bureau {
    margin-bottom: 16px;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
</style>
