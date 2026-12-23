<script lang="ts">
  import { profilStore } from '@identification/profil.store';
  import CarrouselDesInterlocuteurs from '@interlocuteurs/CarrouselDesInterlocuteurs.svelte';
</script>

{#if $profilStore?.parcoursSecurisation.parcoursActuel === 'complet'}
  <div class="dsfr-container">
    <CarrouselDesInterlocuteurs mode="compact" />
  </div>
{/if}

<style lang="scss">
  .dsfr-container {
    padding-top: 3rem;
    background-color: var(--background-alt-grey);
  }
</style>
