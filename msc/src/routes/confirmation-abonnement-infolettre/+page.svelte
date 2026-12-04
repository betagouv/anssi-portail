<script lang="ts">
  import PopoverLienVersParcoursAllégé from '$lib/catalogue/guides/PopoverLienVersParcoursAllege.svelte';
  import Alerte from '$msc/ui/Alerte.svelte';
  import FilAriane from '$msc/ui/FilAriane.svelte';
  import Lien from '$msc/ui/Lien.svelte';
</script>

<div id="confirmation-abonnement-infolettre">
  <dsfr-container>
    <FilAriane propriétésFilAriane={{ feuille: 'Newsletter MesServicesCyber' }} />

    <div class="formulaire">
      <hgroup>
        <h1 class="fr-h2">
          <lab-anssi-icone nom="mail-line" taille="lg"></lab-anssi-icone>Abonnement à la newsletter
        </h1>
      </hgroup>
      <Alerte baliseTitre="h2" type="succès" taille="sm" titre="Merci&#8239;!">
        Votre inscription à la newsletter MesServicesCyber a bien été prise en compte.
      </Alerte>
      <img src="/assets/images/dragon-coeur-entier.svg" width="340" height="255" alt="Le dragon vous remercie" />
      <div class="lien">
        <Lien libelle="Accéder à la page d’accueil" href="/" apparence="bouton" type="secondaire" />
      </div>
    </div>
  </dsfr-container>
</div>

<PopoverLienVersParcoursAllégé />

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;
  @use '../../../../front/assets/styles/grille' as *;

  .lien {
    align-self: center;
  }

  dsfr-container {
    padding: 1rem 0 3rem;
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
