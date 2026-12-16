<script lang="ts">
  import Lien from '@ui/Lien.svelte';

  import type { ItemCyber } from '../Catalogue.types';
  import HerosItemCyber from './HerosItemCyber.svelte';
  import PresentationItemCyber from './PresentationItemCyber.svelte';
  import PublicCibleItemCyber from './PublicCibleItemCyber.svelte';
  import SommaireItemCyber from './SommaireItemCyber.svelte';

  type Props = { item: ItemCyber };

  const { item }: Props = $props();

  const image = $derived('/assets/images/illustrations-services/' + item.illustration);
</script>

<HerosItemCyber {item} {image} />

<SommaireItemCyber replié />

<dsfr-container class="article">
  <div class="contenu-section">
    <SommaireItemCyber sources={item.sources ?? []} />

    <div class="contenu-article">
      <PresentationItemCyber {item} {image} />
      <PublicCibleItemCyber {item} />

      <div class="haut-de-page">
        <Lien href="#haut-de-page" libelle="Haut de page" />
      </div>
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .article {
    padding-block: 40px 0;

    @include a-partir-de(lg) {
      padding-block-start: 48px;
    }

    .contenu-section {
      display: flex;
      flex-direction: column;

      @include a-partir-de(lg) {
        flex-direction: row;
        gap: 32px;
      }
    }
  }

  .haut-de-page {
    margin: 0 auto 40px;
    text-align: center;

    @include a-partir-de(md) {
      text-align: left;
    }
  }
</style>
