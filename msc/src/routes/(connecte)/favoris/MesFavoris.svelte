<script lang="ts">
  import { chargeGuidesDansLeStore } from '$msc/catalogue/stores/guides/guides.store';
  import { itemsCatalogueEnFavori } from '$msc/catalogue/stores/itemsCatalogueEnFavori';
  import ContenuFavoris from '$msc/favoris/ContenuFavoris.svelte';
  import { profilStore } from '$msc/stores/profil.store';
  import Bouton from '$msc/ui/Bouton.svelte';
  import Heros from '$msc/ui/Heros.svelte';
  import IllustrationDragonPasDeResultat from '$msc/ui/IllustrationDragonPasDeResultat.svelte';
  import Lien from '$msc/ui/Lien.svelte';
  import { copieDansLePressePapier } from '$msc/ui/presse-papier';
  import { onMount } from 'svelte';

  const partageLien = async () => {
    const hote = new URL(window.location.href).origin;
    const urlPartagee = `${hote}/favoris-partages/${$profilStore?.idListeFavoris}`;
    const copié = await copieDansLePressePapier(urlPartagee);
    alert(copié ? 'Adresse copiée dans le presse-papier.' : 'Échec de la copie dans le presse-papier.');
  };
  onMount(chargeGuidesDansLeStore);
</script>

<Heros
  titre="Services et ressources favoris"
  description="Retrouvez tous vos contenus cyber à partager."
  format="banniere"
  theme="clair"
  propriétésFilAriane={{ feuille: 'Favoris' }}
/>

<dsfr-container>
  <div class="favoris">
    {#if $itemsCatalogueEnFavori.length === 0}
      <div class="contenu-sans-favoris">
        <IllustrationDragonPasDeResultat texteAlternatif="Aucun favori sauvegardé" />
        <h2>Ajoutez vos services et ressources favoris et partagez-les facilement au sein de votre organisation.</h2>
        <Lien href="/catalogue" apparence="bouton" taille="lg" libelle="Explorer le catalogue"></Lien>
      </div>
    {:else}
      <div class="banniere-partage-favoris">
        <p>
          Une liste de favoris bien pensée est la clé pour sensibiliser efficacement vos équipes à la cybersécurité.
        </p>
        <Bouton type="primaire" libelle="Partager mes favoris" icone="share-line" surClic={partageLien} />
      </div>
      <ContenuFavoris avecBoutonFavori itemsEnFavori={$itemsCatalogueEnFavori} />
    {/if}
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive' as *;

  dsfr-container {
    padding: 16px 0;
  }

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

  .banniere-partage-favoris {
    background-color: var(--background-alt-blue-france);
    border-radius: 8px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    margin-bottom: 32px;

    p {
      font-weight: bold;
      font-size: 1.125rem;
      line-height: 1.75rem;
      margin: 0;
      padding: 0;
    }

    @include a-partir-de(sm) {
      align-items: flex-start;
    }

    @include a-partir-de(lg) {
      flex-direction: row;
    }
  }
</style>
