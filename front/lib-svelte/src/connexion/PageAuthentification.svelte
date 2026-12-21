<script lang="ts">
  import DsfrConnect from '@lab-anssi/ui-kit/dsfr/DsfrConnect.svelte';
  import { getContext, onMount, type Snippet } from 'svelte';

  import IllustrationConnexionInscription from './IllustrationConnexionInscription.svelte';
  import { destinationAvecSuivi, lienConnexionOIDC, paramètresRedirection } from './redirectionConnexion';

  const { children, alternative }: { children: Snippet; alternative: Snippet<[string]> } = $props();

  const destination = getContext<URL>('location').searchParams.get('urlRedirection');
  const paramètres = paramètresRedirection(destination);
  let lienConnexion = $state(lienConnexionOIDC(destination));

  onMount(() => {
    if (destination) lienConnexion = lienConnexionOIDC(destinationAvecSuivi(destination, window.location.origin));
  });
</script>

<div class="dsfr-container connexion">
  <div class="contenu-section">
    <div class="contenu-principal">
      {@render children()}
      <DsfrConnect href={lienConnexion} />
      <div class="alternative">{@render alternative(paramètres)}</div>
    </div>
    <div class="contenu-secondaire">
      <IllustrationConnexionInscription {destination} />
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .connexion {
    text-align: center;
    padding-block: 2rem;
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

    > :global(p),
    .alternative > :global(p) {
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
