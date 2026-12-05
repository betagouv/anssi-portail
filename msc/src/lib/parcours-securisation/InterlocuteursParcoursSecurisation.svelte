<script lang="ts">
  import CarrouselDesInterlocuteurs from '$lib/interlocuteurs/CarrouselDesInterlocuteurs.svelte';
  import { utiliseProfil } from '$lib/profils/profil.store';

  const profil = utiliseProfil();
</script>

{#if $profil?.parcoursSecurisation.parcoursActuel === 'complet'}
  <dsfr-container>
    <CarrouselDesInterlocuteurs mode="compact" />
  </dsfr-container>
{/if}

<style lang="scss">
  dsfr-container {
    padding-top: 3rem;
    background-color: var(--background-alt-grey);
  }
</style>
