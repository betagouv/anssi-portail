<script lang="ts">
  import ApresAuthentification from '$lib/authentification/ApresAuthentification.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

{#if data.statutRendu === 403}
  <dsfr-container>
    <div class="contenu-section">
      <h2>Vous ne pouvez pas accéder à MesServicesCyber sans double authentification.</h2>
      <p class="texte-chapo-xl">
        Veuillez en activer une auprès de votre fournisseur d’identité, puis vous connecter à nouveau.
      </p>
      <dsfr-button markup="a" href="/oidc/deconnexion" label="Se reconnecter"></dsfr-button>
    </div>
  </dsfr-container>
{:else}
  <ApresAuthentification />
{/if}

<style lang="scss">
  dsfr-container {
    .contenu-section {
      margin: 6rem 0;

      h2 {
        margin-bottom: 0.5rem;
      }

      p {
        margin-bottom: 1.5rem;
      }

      dsfr-button {
        margin-bottom: 1.5rem;
      }
    }
  }
</style>
