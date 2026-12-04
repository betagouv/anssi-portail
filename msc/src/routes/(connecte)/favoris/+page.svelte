<script lang="ts">
  import type { ItemCyber } from '$msc/catalogue/Catalogue.types';
  import { catalogueStore } from '$msc/catalogue/stores/catalogue.store';

  import ClientConnecté from '$lib/ClientConnecte.svelte';
  import { itemsCyber } from '$lib/fiches/registre';

  import Page from './MesFavoris.svelte';

  function initialiseCatalogue() {
    catalogueStore.initialise(itemsCyber as ItemCyber[]);
  }
</script>

<div id="favoris">
  <ClientConnecté initialise={initialiseCatalogue}><Page /></ClientConnecté>
</div>
