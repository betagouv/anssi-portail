<script lang="ts">
  import type { ItemCyber } from '@catalogue/Catalogue.types';
  import { profilStore } from '@identification/profil.store';
  import LienHautDePage from '@ui/LienHautDePage.svelte';

  import AutresRessources from './AutresRessources.svelte';
  import Contacts from './contacts/Contacts.svelte';
  import Favoris from './Favoris.svelte';
  import Financements from './Financements.svelte';
  import Parcours from './parcours/Parcours.svelte';
  import TestsCyber from './tests-cyber/TestsCyber.svelte';

  const { itemsCyber }: { itemsCyber: ItemCyber[] } = $props();
</script>

<div class="conteneur-externe">
  <div class="dsfr-container">
    <div class="conteneur-interne">
      {#if $profilStore?.prenom}
        <h1>Bonjour {$profilStore.prenom},</h1>
      {/if}

      <Parcours />

      <Contacts />

      <Financements />

      <TestsCyber />

      <Favoris {itemsCyber} />

      <AutresRessources />

      <LienHautDePage />
    </div>
  </div>
</div>

<style lang="scss">
  h1 {
    margin: 0;
  }
  .conteneur-externe {
    padding: 4.5rem 0;
    background-color: var(--background-alt-beige-gris-galet, #f9f6f2);

    .conteneur-interne {
      display: flex;
      flex-direction: column;
      gap: 3rem;
    }
  }
</style>
