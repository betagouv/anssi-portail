<script lang="ts">
  import type { Snippet } from 'svelte';

  import IllustrationConnexionInscription from './IllustrationConnexionInscription.svelte';

  const { children, alternative }: { children: Snippet; alternative: Snippet } = $props();
</script>

<dsfr-container class="connexion">
  <div class="contenu-section">
    <div class="contenu-principal">
      {@render children()}
      <dsfr-connect data-themeable="false" href="/oidc/connexion"></dsfr-connect>
      <div class="alternative">{@render alternative()}</div>
    </div>
    <div class="contenu-secondaire">
      <IllustrationConnexionInscription />
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .connexion {
    text-align: center;
    padding: 2rem 0;
  }

  .contenu-section {
    display: flex;
    flex-direction: column;
    margin: 0;
    gap: 3rem;

    @include a-partir-de(lg) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
  }

  .contenu-principal {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 24px;

    :global(h1) {
      margin: 0;
    }

    :global(.nowrap) {
      white-space: nowrap;
    }

    :global(p) {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 400;
      line-height: 1.75rem;
    }
  }

  .alternative {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;

    @include a-partir-de(sm) {
      flex-direction: row;
      gap: 8px;
    }
  }
</style>
