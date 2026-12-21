<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import type { ItemCyber } from '@catalogue/Catalogue.types';
  import type { Guide } from '@catalogue/Guide.types';
  import { catalogueStore } from '@catalogue/stores/catalogue.store';
  import { chargeGuidesDansLeStore, guidesStore } from '@catalogue/stores/guides/guides.store';
  import { listeItemsFavoris } from '@catalogue/stores/itemsCatalogueEnFavori';
  import { profilStore } from '@identification/profil.store';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '@ui/IllustrationDragonPasDeResultat.svelte';

  import ContenuFavoris from './ContenuFavoris.svelte';

  let prenom = $state('');
  let itemsCyberPartages = $state<(ItemCyber | Guide)[]>();

  type FavorisPartagesAPI = {
    prenom: string;
    favorisPartages: string[];
  };

  let estConnecte = $derived(!!$profilStore);

  onMount(async () => {
    try {
      const reponse = await axios.get<FavorisPartagesAPI>(`/api${window.location.pathname}`);
      prenom = reponse.data.prenom;
      await chargeGuidesDansLeStore();
      itemsCyberPartages = listeItemsFavoris(reponse.data.favorisPartages, $catalogueStore.items, $guidesStore);
    } catch {
      prenom = '?';
      itemsCyberPartages = [];
    }
  });
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Services et ressources partagés' };
</script>

<Heros
  description={prenom ? `Cette liste de services et ressources est partagée par ${prenom}` : ''}
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
  titre="Services et ressources partagés"
/>

<div class="dsfr-container">
  <div class="contenu-section">
    <div class="favoris">
      {#if !itemsCyberPartages}
        <p>Chargement…</p>
      {:else if itemsCyberPartages.length === 0}
        <div class="contenu-sans-favoris">
          <IllustrationDragonPasDeResultat />
          <h2>La liste de services et ressources est vide.</h2>
        </div>
      {:else}
        <ContenuFavoris avecBoutonFavori={estConnecte} itemsEnFavori={itemsCyberPartages} />
      {/if}
    </div>
  </div>
</div>

<style lang="scss">
  .favoris {
    margin-top: 48px;
    margin-bottom: 48px;
  }

  .contenu-sans-favoris {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    margin: 72px auto 97px;
    max-width: 588px;
  }

  .contenu-sans-favoris h2 {
    text-align: center;
  }

  .dsfr-container {
    padding-block: 72px;
  }
</style>
