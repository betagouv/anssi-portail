<script lang="ts">
  import DsfrUser from '@lab-anssi/ui-kit/dsfr/DsfrUser.svelte';

  import Lien from '../ui/Lien.svelte';
  import { profilStore } from './profil.store';

  const id = $props.id();
</script>

<div class="conteneur-zone-indentification">
  {#if $profilStore === undefined}
    <Lien
      apparence="bouton"
      type="tertiaire-sans-bordure"
      href="/connexion"
      taille="sm"
      libelle="Se connecter"
      icone="account-circle-fill"
    />
  {:else}
    <DsfrUser
      buttonKind="tertiary-no-outline"
      buttonIcon="account-circle-fill"
      buttonLabel="{$profilStore.prenom} {$profilStore.nom}"
      id={`utilisateur-${id}`}
      buttonId={`utilisateur-btn-${id}`}
      collapseId={`nav-utilisateur-${id}`}
      hasLogout
      onlogout={() => (window.location.href = '/oidc/deconnexion')}
    />
  {/if}
</div>

<style lang="scss">
  * {
    box-sizing: border-box;
  }

  .conteneur-zone-indentification {
    display: flex;
    align-items: center;
  }
</style>
