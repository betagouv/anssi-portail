<script lang="ts">
  import type { Snippet } from 'svelte';

  import EnteteFiltres from '@catalogue/EnteteFiltres.svelte';
  import { détecteRendu } from '@utils/rendu.svelte';

  interface Props {
    filtreActif: boolean;
    children?: Snippet;
  }

  let { filtreActif, children }: Props = $props();
  const rendu = détecteRendu();
</script>

{#if rendu.estPlusPetitQueBureau}
  <div class="sommaire-replie">
    <details>
      <summary>
        <EnteteFiltres variante="mobile" {filtreActif} />
      </summary>
      <div class="barre-filtres">
        {@render children?.()}
      </div>
    </details>
  </div>
{/if}

<style lang="scss">
  @use '../../../assets/styles/sommaire-mobile' as *;

  .sommaire-replie {
    @include sommaire-mobile;
    max-height: 100dvh;
    z-index: calc(var(--ground) + 751);

    &:has(details[open]) {
      padding: 0;
      z-index: calc(var(--ground) + 761);

      summary {
        background-color: var(--blue-france-925-125);
        padding: 12px 16px;
      }

      .barre-filtres {
        box-sizing: border-box;
        padding: 1rem;
      }
    }
  }

  summary {
    display: flex;
    list-style: none;

    &::-webkit-details-marker {
      display: none;
    }
  }

  .barre-filtres {
    display: flex;
    flex-direction: column;
    width: calc(100dvw - 32px);
    gap: 1rem;
  }
</style>
