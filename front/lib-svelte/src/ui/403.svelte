<script lang="ts">
  import Lien from './Lien.svelte';
</script>

<div class="dsfr-container">
  <div class="contenu-section">
    <h1 class="fr-h2">Vous ne pouvez pas accéder à MesServicesCyber sans double authentification.</h1>
    <p class="texte-chapo-xl">
      Veuillez en activer une auprès de votre fournisseur d’identité, puis vous connecter à nouveau.
    </p>
    <div class="action">
      <Lien apparence="bouton" href="/oidc/deconnexion" libelle="Se reconnecter" />
    </div>
  </div>
</div>

<style>
  .contenu-section {
    margin: 6rem 0;
  }

  h1 {
    margin-bottom: 0.5rem;
  }

  p,
  .action {
    margin-bottom: 1.5rem;
  }
</style>
