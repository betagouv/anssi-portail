<script lang="ts">
  import DsfrConnect from '@lab-anssi/ui-kit/dsfr/DsfrConnect.svelte';
  import { getContext, onMount } from 'svelte';

  import { Seo } from '@plateforme/seo';

  import IllustrationConnexionInscription from './IllustrationConnexionInscription.svelte';
  import { destinationAvecSuivi, lienConnexionOIDC } from './redirectionConnexion';

  const destination = getContext<URL>('location').searchParams.get('urlRedirection');
  let lienConnexion = $state(lienConnexionOIDC(destination));

  onMount(() => {
    if (destination) lienConnexion = lienConnexionOIDC(destinationAvecSuivi(destination, window.location.origin));
  });
</script>

<Seo donnéesStructurées={() => ({ type: 'WebPage' })} />

<div class="dsfr-container connexion">
  <div class="contenu-section">
    <div class="contenu-principal">
      <h1>Connectez-vous ou <br />créez votre compte</h1>
      <p>
        Rejoignez notre programme d'accompagnement gratuit et protégez dès maintenant votre organisation contre les
        risques cyber les plus courants.
      </p>
      <DsfrConnect href={lienConnexion} />
    </div>
    <div class="contenu-secondaire">
      <IllustrationConnexionInscription {destination} />
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .connexion {
    flex-grow: 1;
    text-align: center;
    padding-block: 2rem;
  }

  .contenu-section {
    display: flex;
    flex-direction: column;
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
    gap: 1.5rem;
    padding-inline: 2rem;

    h1 {
      margin: 0;
    }

    p {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 400;
      line-height: 1.75rem;
    }
  }
</style>
