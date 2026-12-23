<script lang="ts">
  import PopoverLienVersParcoursAllégé from '@catalogue/guides/PopoverLienVersParcoursAllege.svelte';
  import Alerte from '@ui/Alerte.svelte';
  import { fabriqueFilAriane } from '@ui/filAriane';
  import FilAriane from '@ui/FilAriane.svelte';
  import Icone from '@ui/Icone.svelte';

  import Lien from '../ui/Lien.svelte';
</script>

<div class="dsfr-container">
  <FilAriane segments={fabriqueFilAriane({ feuille: 'Newsletter MesServicesCyber' })} />

  <div class="formulaire">
    <hgroup>
      <h1 class="fr-h2">
        <Icone nom="mail-line" taille="lg" />Abonnement à la newsletter
      </h1>
    </hgroup>
    <Alerte baliseTitre="h2" type="succès" taille="sm" titre="Merci&#8239;!">
      Votre inscription à la newsletter MesServicesCyber a bien été prise en compte.
    </Alerte>
    <img src="/assets/images/dragon-coeur-entier.svg" width="340" height="255" alt="" />
    <div class="lien">
      <Lien libelle="Accéder à la page d’accueil" href="/" apparence="bouton" type="secondaire" />
    </div>
  </div>
</div>

<PopoverLienVersParcoursAllégé />

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  @use '../../../assets/styles/grille' as *;

  .lien {
    align-self: center;
  }

  .dsfr-container {
    padding-block: 1rem 3rem;
  }

  .formulaire {
    background-color: var(--background-alt-blue-france);
    display: flex;
    flex-direction: column;
    margin-top: 1.5rem;
    padding: 3.5rem 1rem;
    gap: 2rem;

    img {
      max-width: min(340px, 100%);
      align-self: center;
    }

    @include a-partir-de(lg) {
      max-width: taille-pour-colonnes(8);
      margin-left: auto;
      margin-right: auto;
    }
  }

  h1 {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1.5rem;

    @include a-partir-de(md) {
      flex-direction: row;
    }
  }
</style>
