<script lang="ts">
  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import { catalogueStore } from '$lib/catalogue/stores/catalogue.store';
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
