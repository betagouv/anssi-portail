<script lang="ts">
  import ContenuFavoris from '$lib/favoris/ContenuFavoris.svelte';
  import { initialiseFavorisDePage } from '$lib/favoris/favorisDePage.svelte';
  import Heros from '$lib/ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '$lib/ui/IllustrationDragonPasDeResultat.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  initialiseFavorisDePage(() => data.favoris);
</script>

<div id="favoris-partages">
  <Heros
    description={`Cette liste de services et ressources est partagée par ${data.prenom}`}
    format="banniere"
    propriétésFilAriane={{ feuille: 'Services et ressources partagés' }}
    theme="clair"
    titre="Services et ressources partagés"
  />

  <dsfr-container>
    <div class="contenu-section">
      <div class="favoris">
        {#if data.items.length === 0}
          <div class="contenu-sans-favoris">
            <IllustrationDragonPasDeResultat texteAlternatif="Aucun favori sauvegardé" />
            <h2>La liste de services et ressources est vide.</h2>
          </div>
        {:else}
          <ContenuFavoris avecBoutonFavori={!!data.profil} itemsEnFavori={data.items} />
        {/if}
      </div>
    </div>
  </dsfr-container>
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
