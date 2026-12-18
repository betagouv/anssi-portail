<script lang="ts">
  interface Props {
    variante: 'mobile' | 'bureau';
    filtreActif: boolean;
  }

  let { variante, filtreActif }: Props = $props();
</script>

<div class="entete-filtres" class:bureau={variante === 'bureau'}>
  {#if filtreActif}
    <img class="menu" src="/assets/images/icone-filtre-plein.svg" width="16" height="16" alt="" />
  {:else}
    <img class="menu" src="/assets/images/icone-filtre-vide.svg" width="16" height="16" alt="" />
  {/if}
  <span class="titre-menu">
    Filtres{#if filtreActif}<span class="sr-only"> (filtres actifs)</span>{/if}
  </span>
  {#if variante === 'mobile'}
    <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
  {/if}
</div>

<style>
  .bureau {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 16px;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }
</style>
