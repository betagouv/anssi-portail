<script lang="ts">
  import { onMount } from 'svelte';

  import ConnexionCyberdepart from './ConnexionCyberdepart.svelte';
  import ConnexionGenerique from './ConnexionGenerique.svelte';
  import ConnexionParcoursComplet from './ConnexionParcoursComplet.svelte';
  import { parcoursDepuisUrlRedirection, type ParcoursConnexion } from './parcoursConnexion';

  const encarts = {
    cyberdepart: ConnexionCyberdepart,
    complet: ConnexionParcoursComplet,
    generique: ConnexionGenerique,
  };

  let parcours: ParcoursConnexion | undefined = $state();
  onMount(() => {
    parcours = parcoursDepuisUrlRedirection(new URLSearchParams(window.location.search).get('urlRedirection'));
  });

  const Encart = $derived(parcours && encarts[parcours]);
</script>

<div class="illustration">
  {#if Encart}
    <Encart />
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
