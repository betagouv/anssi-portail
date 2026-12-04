<script lang="ts">
  import { page } from '$app/state';
</script>

{#if page.status === 403}
  <dsfr-container>
    <div class="contenu-section">
      <h1 class="fr-h2">Vous ne pouvez pas accéder à MesServicesCyber sans double authentification.</h1>
      <p class="texte-chapo-xl">
        Veuillez en activer une auprès de votre fournisseur d’identité, puis vous connecter à nouveau.
      </p>
      <dsfr-button markup="a" href="/oidc/deconnexion" label="Se reconnecter"></dsfr-button>
    </div>
  </dsfr-container>
{:else}
  <h1>Authentification refusée</h1>
{/if}

<style lang="scss">
  dsfr-container {
    .contenu-section {
      margin: 6rem 0;

      h1 {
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
