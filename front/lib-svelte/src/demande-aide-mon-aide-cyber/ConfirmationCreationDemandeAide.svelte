<script lang="ts">
  import Lien from '@ui/Lien.svelte';

  interface Props {
    mode?: 'carte' | 'embarque';
    cacheLesLiens?: boolean;
    niveauTitre: 2 | 3;
  }

  let { mode = 'carte', cacheLesLiens = false, niveauTitre }: Props = $props();
</script>

<div class={['confirmation', mode]}>
  <svelte:element this={`h${niveauTitre}`} class="fr-h3">Votre demande a bien été envoyée&#8239;!</svelte:element>
  <p>Un Aidant cyber prendra bientôt contact avec vous pour vous accompagner dans les prochaines étapes.</p>
  {#if !cacheLesLiens}
    <div class="retour-accueil">
      <Lien apparence="bouton" libelle="Explorer les services pour se lancer" href="/" />
    </div>
    <Lien href="/" libelle="Revenir à la page d'accueil"></Lien>
  {/if}
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .confirmation {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;

    &.carte {
      max-width: 792px;
      padding: 48px 24px 72px 24px;
      margin: auto;
      border-radius: 8px;
      border: 1px solid var(--border-default-grey);
      background: #fff;

      @include a-partir-de(md) {
        padding: 48px 80px 72px 80px;
      }
    }

    .fr-h3 {
      margin: 24px 0 10px 0;
    }
    p {
      margin: 0 0 40px;
    }
    .retour-accueil {
      margin-bottom: 16px;
    }
  }
</style>
