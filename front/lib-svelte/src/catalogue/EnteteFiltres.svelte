<script lang="ts">
  interface Props {
    filtreActif: boolean;
  }

  let { filtreActif }: Props = $props();
</script>

<div class="entete-filtres">
  {#if filtreActif}
    <img class="menu" src="/assets/images/icone-filtre-plein.svg" width="16" height="16" alt="" />
  {:else}
    <img class="menu" src="/assets/images/icone-filtre-vide.svg" width="16" height="16" alt="" />
  {/if}
  <span class="titre-menu">
    Filtres{#if filtreActif}<span class="sr-only"> (filtres actifs)</span>{/if}
  </span>
  <img class="chevron" src="/assets/images/icone-chevron-bas.svg" width="16" height="16" alt="" />
</div>
