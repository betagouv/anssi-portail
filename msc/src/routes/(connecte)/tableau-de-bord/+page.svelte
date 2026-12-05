<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';

  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import { catalogueStore } from '$lib/catalogue/stores/catalogue.store';
  import ClientConnecté from '$lib/ClientConnecte.svelte';
  import { itemsCyber } from '$lib/fiches/registre';
  import { profilStore } from '$lib/stores/profil.store';
  import Lien from '$lib/ui/Lien.svelte';

  import type { PageProps } from './$types';
  import AutresRessources from './AutresRessources.svelte';
  import Contacts from './contacts/Contacts.svelte';
  import Favoris from './Favoris.svelte';
  import Financements from './Financements.svelte';
  import Parcours from './parcours/Parcours.svelte';
  import TestsCyber from './tests-cyber/TestsCyber.svelte';

  const { data }: PageProps = $props();

  function initialiseCatalogue() {
    catalogueStore.initialise(itemsCyber as ItemCyber[], data.repartition);
  }
</script>

<div id="tableau-de-bord">
  <ClientConnecté initialise={initialiseCatalogue}>
    <div class="conteneur-externe">
      <DsfrContainer>
        <div class="conteneur-interne">
          <h1>Bonjour {$profilStore?.prenom},</h1>

          <Parcours />

          <Contacts />

          <Financements />

          <TestsCyber réalisationMiniTests={data.réalisationMiniTests} pourcentageNiveau={data.pourcentageNiveau} />

          <Favoris />

          <AutresRessources />

          <Lien libelle="Haut de page" href="#" taille="md" icone="arrow-up-fill" />
        </div>
      </DsfrContainer>
    </div>
  </ClientConnecté>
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
