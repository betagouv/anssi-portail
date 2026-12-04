<script lang="ts">
  import axios from '@anssi-portail/axios';

  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import type { Guide } from '$lib/catalogue/Guide.types';
  import { catalogueStore } from '$lib/catalogue/stores/catalogue.store';
  import { chargeGuidesDansLeStore, guidesStore } from '$lib/catalogue/stores/guides/guides.store';
  import { listeItemsFavoris } from '$lib/catalogue/stores/itemsCatalogueEnFavori';
  import ClientConnecté from '$lib/ClientConnecte.svelte';
  import ContenuFavoris from '$lib/favoris/ContenuFavoris.svelte';
  import { itemsCyber } from '$lib/fiches/registre';
  import { utiliseProfil } from '$lib/stores/profil.store';
  import type { PropriétésFilAriane } from '$lib/ui/filAriane';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '$lib/ui/IllustrationDragonPasDeResultat.svelte';

  import type { PageProps } from './$types';

  const { params }: PageProps = $props();

  function initialiseCatalogue() {
    catalogueStore.initialise(itemsCyber as ItemCyber[]);
  }

  const profil = utiliseProfil();

  let prenom = $state('');
  let itemsCyberPartages: (ItemCyber | Guide)[] = $state([]);

  type FavorisPartagesAPI = {
    prenom: string;
    favorisPartages: string[];
  };

  let estConnecte = $derived(!!$profil);

  async function chargeFavoris() {
    try {
      const reponse = await axios.get<FavorisPartagesAPI>(`/api/favoris-partages/${encodeURIComponent(params.id)}`);
      prenom = reponse.data.prenom;
      await chargeGuidesDansLeStore();
      itemsCyberPartages = listeItemsFavoris(reponse.data.favorisPartages, $catalogueStore.items, $guidesStore);
    } catch {
      prenom = '?';
      itemsCyberPartages = [];
    }
  }
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Services et ressources partagés' };
</script>

<div id="favoris-partages">
  <ClientConnecté surProfilChargé={chargeFavoris} initialise={initialiseCatalogue}>
    <Heros
      description={`Cette liste de services et ressources est partagée par ${prenom}`}
      format="banniere"
      {propriétésFilAriane}
      theme="clair"
      titre="Services et ressources partagés"
    />

    <dsfr-container>
      <div class="contenu-section">
        <div class="favoris">
          {#if itemsCyberPartages.length === 0}
            <div class="contenu-sans-favoris">
              <IllustrationDragonPasDeResultat texteAlternatif="Aucun favori sauvegardé" />
              <h2>La liste de services et ressources est vide.</h2>
            </div>
          {:else}
            <ContenuFavoris avecBoutonFavori={estConnecte} itemsEnFavori={itemsCyberPartages} />
          {/if}
        </div>
      </div>
    </dsfr-container>
  </ClientConnecté>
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

  dsfr-container {
    padding: 72px 0;
  }
</style>
