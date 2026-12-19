<script lang="ts">
  import type { Snippet } from 'svelte';

  import { estServeur } from '@plateforme/environnement';
  import EnteteFiltres from '@catalogue/EnteteFiltres.svelte';
  import { détecteRendu } from '@utils/rendu.svelte';

  interface Props {
    catalogue?: boolean;
    filtreActif: boolean;
    avantEntete?: Snippet;
    children?: Snippet;
  }

  let { catalogue = false, filtreActif, avantEntete, children }: Props = $props();
  const rendu = détecteRendu();
</script>

{#if rendu.estBureau || estServeur}
  <div class="sommaire sommaire-deplie" class:catalogue>
    <div class="barre-filtres">
      {@render avantEntete?.()}
      <EnteteFiltres variante={catalogue ? 'catalogue' : 'bureau'} {filtreActif} />
      {@render children?.()}
    </div>
  </div>
{/if}

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .sommaire-deplie {
    min-width: 282px;
  }

  .catalogue {
    display: none;
    @include a-partir-de(lg) {
      display: flex;
      flex-direction: column;
    }
  }

  .barre-filtres {
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 1rem;
  }
</style>
