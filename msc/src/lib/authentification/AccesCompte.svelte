<script lang="ts">
  import Illustration from '$lib/connexion/IllustrationConnexionInscription.svelte';
  import type { ParcoursConnexion } from '$lib/connexion/parcoursConnexion';
  import Lien from '$lib/ui/Lien.svelte';

  const { inscription, parcours }: { inscription: boolean; parcours: ParcoursConnexion } = $props();
</script>

<dsfr-container class="connexion">
  <div class="contenu-section">
    <div class="contenu-principal">
      <div>
        <h1>
          {inscription ? 'Créez votre compte' : 'Connectez-vous à'} <span class="nowrap">MesServicesCyber</span>
        </h1>
        <p>
          {inscription ? 'Créez un compte' : 'Connectez-vous'} pour rejoindre notre programme d'accompagnement gratuit et
          protéger votre organisation contre les risques cyber les plus courants.
        </p>
        <dsfr-connect data-themeable="false" href="/oidc/connexion"></dsfr-connect>
        {#if inscription}
          <div class="deja-un-compte">
            <p>Vous avez déjà un compte&#8239;?</p>
            <Lien href="/connexion" libelle="Se connecter" />
          </div>
        {:else}
          <div class="pas-de-compte">
            <p>Vous n’avez pas encore de compte&#8239;?</p>
            <Lien href="/inscription" libelle="S’inscrire" />
          </div>
        {/if}
      </div>
    </div>
    <div class="contenu-secondaire">
      <div id="illustration-connexion-inscription"><Illustration {parcours} /></div>
    </div>
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../styles/responsive' as *;

  .connexion {
    text-align: center;
    padding: 2rem 0;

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

      .contenu-principal {
        display: flex;
        flex-direction: column;
        justify-content: center;

        & > div {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;

          h1 {
            margin: 0;

            .nowrap {
              white-space: nowrap;
            }
          }

          p {
            margin: 0;
            font-size: 1.125rem;
            font-weight: 400;
            line-height: 1.75rem;
          }
        }
      }
    }
  }

  .deja-un-compte,
  .pas-de-compte {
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
