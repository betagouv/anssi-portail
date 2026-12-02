<script lang="ts">
  import { onMount } from 'svelte';

  import ConnexionCyberdepart from './ConnexionCyberdepart.svelte';
  import ConnexionGenerique from './ConnexionGenerique.svelte';
  import ConnexionParcoursComplet from './ConnexionParcoursComplet.svelte';

  let parcours = $state('');
  onMount(() => {
    const urlRedirection = new URLSearchParams(window.location.search).get('urlRedirection');
    const pageSource = new URL(urlRedirection ?? '/', 'https://msc').pathname;
    parcours = pageSource === '/modules/1' ? 'allégé' : pageSource === '/parcours-complet' ? 'complet' : 'générique';
  });
</script>

<div class="illustration">
  {#if parcours === 'allégé'}
    <ConnexionCyberdepart />
  {:else if parcours === 'complet'}
    <ConnexionParcoursComplet />
  {:else if parcours === 'générique'}
    <ConnexionGenerique />
  {/if}
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .illustration {
    @include a-partir-de(lg) {
      max-width: 588px;
      margin-left: auto;
    }
    :global(.illustration-animee) {
      max-width: 490px;
      margin: auto;
    }
  }
</style>
