<script lang="ts">
  import { DsfrContainer } from '@lab-anssi/ui-kit';

  import CarteItem from '$lib/catalogue/CarteItem.svelte';
  import type { ItemCyber } from '$lib/catalogue/Catalogue.types';
  import type { Guide } from '$lib/catalogue/Guide.types';

  interface Props {
    titre: string;
    explication: string;
    items: Array<ItemCyber | Guide>;
    ancre: string;
    sourceIllustration?: string;
    classeCss?: string;
  }

  let { titre, explication, items, ancre, sourceIllustration, classeCss = '' }: Props = $props();
</script>

<div id={ancre} class={`action ${classeCss}`}>
  <DsfrContainer>
    <div class="contenu-action">
      <div class="description">
        <h2>{titre}</h2>
        <p class="explication">{explication}</p>
        {#if sourceIllustration}
          <img class="illustration" src={sourceIllustration} width="282" height="211" alt="Illustration {titre}" />
        {/if}
      </div>
      <div class="contenu-droite">
        <h4>Ressources</h4>
        <div class="cartes">
          {#each items as item (item.id)}
            <CarteItem {item} />
          {/each}
        </div>
      </div>
    </div>
  </DsfrContainer>
</div>

<style lang="scss">
  @use '../../styles/responsive' as *;

  .action {
    padding-top: 48px;
    padding-bottom: 48px;
    scroll-margin-top: 90px; /* Hauteur de la barre de navigation */

    .explication {
      margin: 0;
      font-size: 1.125rem;
      line-height: 1.75rem;
    }

    .illustration {
      margin: 32px 0 40px;
      max-width: 282px;
    }

    .contenu-action {
      display: flex;
      flex-direction: column;
      gap: 24px;

      @include a-partir-de(lg) {
        display: grid;
        grid-template-columns: 282px 1fr;
      }

      .contenu-droite {
        display: flex;
        flex-direction: column;

        .cartes {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(282px, 1fr));
          gap: 24px;
        }
      }
    }

    h4 {
      grid-column: 1 / -1;
      @include a-partir-de(lg) {
        margin-top: 8px;
        grid-column: 2/-1;
      }
    }

    :global(.carte) {
      width: auto;
      margin-bottom: 24px;
    }
  }
</style>
