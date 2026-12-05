<script lang="ts">
  import ConnexionCyberdepart from './ConnexionCyberdepart.svelte';
  import ConnexionGenerique from './ConnexionGenerique.svelte';
  import ConnexionParcoursComplet from './ConnexionParcoursComplet.svelte';
  import type { ParcoursConnexion } from './parcoursConnexion';

  const encarts = {
    cyberdepart: ConnexionCyberdepart,
    complet: ConnexionParcoursComplet,
    generique: ConnexionGenerique,
  };

  const { parcours }: { parcours: ParcoursConnexion } = $props();
  const Encart = $derived(encarts[parcours]);
</script>

<div class="illustration">
  <Encart />
</div>

<style lang="scss">
  @use '../../styles/responsive' as *;

  .illustration {
    :global(.illustration-animee) {
      max-width: 490px;
      margin: auto;
    }
  }
</style>
