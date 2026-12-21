<script lang="ts">
  import ConnexionCyberdepart from './ConnexionCyberdepart.svelte';
  import ConnexionGenerique from './ConnexionGenerique.svelte';
  import ConnexionParcoursComplet from './ConnexionParcoursComplet.svelte';
  import { parcoursDepuisUrlRedirection } from './parcoursConnexion';

  const { destination }: { destination: string | null } = $props();

  const encarts = {
    cyberdepart: ConnexionCyberdepart,
    complet: ConnexionParcoursComplet,
    generique: ConnexionGenerique,
  };

  const Encart = $derived(encarts[parcoursDepuisUrlRedirection(destination)]);
</script>

<div class="illustration">
  <Encart />
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .illustration {
    :global(.illustration-animee) {
      max-width: 490px;
      margin: auto;
    }
  }
</style>
