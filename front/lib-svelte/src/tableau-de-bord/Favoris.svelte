<script lang="ts">
  import { onMount } from 'svelte';

  import CarteItem from '@catalogue/CarteItem.svelte';
  import type { ItemCyber } from '@catalogue/Catalogue.types';
  import { chargeGuidesDansLeStore, guidesStore } from '@catalogue/stores/guides/guides.store';
  import { listeItemsFavoris } from '@catalogue/stores/itemsCatalogueEnFavori';
  import { favorisStore } from '@favoris/favoris.store';
  import Lien from '@ui/Lien.svelte';
  import { détecteRendu } from '@utils/rendu.svelte';

  import TitreDeSection from './TitreDeSection.svelte';

  const { itemsCyber }: { itemsCyber: ItemCyber[] } = $props();
  const itemsEnFavori = $derived(listeItemsFavoris($favorisStore, itemsCyber, $guidesStore));

  onMount(chargeGuidesDansLeStore);

  const rendu = détecteRendu();
  const nombreMaxDeCartesAffichées = $derived({ mobile: 1, tablette: 2, bureau: 3 }[rendu.affichageCourant]);
  const nombreDeCartesAffichées = $derived(Math.min(itemsEnFavori.length, nombreMaxDeCartesAffichées));
</script>

{#if nombreDeCartesAffichées > 0}
  <div class="favoris">
    <div class="titre">
      <TitreDeSection libellé="Favoris" icône="heart-line" />
    </div>

    <div class="cartes">
      {#each { length: nombreDeCartesAffichées }, i}
        <CarteItem item={itemsEnFavori[i]} avecBoutonFavori={true} />
      {/each}
    </div>

    <div class="lien">
      <Lien href="/favoris" libelle="Accéder à tous mes favoris" icone="arrow-right-line" iconeADroite />
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .favoris {
    display: grid;
    grid-template-areas:
      'titre'
      'cartes'
      'lien';
    grid-row-gap: 1.5rem;

    @include a-partir-de(md) {
      grid-template-columns: 1fr auto;
      grid-template-areas:
        'titre lien'
        'cartes cartes';
    }

    .titre {
      grid-area: titre;
    }

    .cartes {
      --nombre-cartes: 1;

      @include a-partir-de(md) {
        --nombre-cartes: 2;
      }

      @include a-partir-de(lg) {
        --nombre-cartes: 3;
      }

      display: grid;
      grid-template-columns: repeat(var(--nombre-cartes), 1fr);
      grid-area: cartes;
      gap: 1.5rem 1rem;
    }

    .lien {
      grid-area: lien;

      @include a-partir-de(md) {
        align-self: center;
      }
    }
  }
</style>
