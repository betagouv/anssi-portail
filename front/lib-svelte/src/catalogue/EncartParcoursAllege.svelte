<script lang="ts">
  import BadgeOrganisationsAccompagnées from '@demande-aide-mon-aide-cyber/BadgeOrganisationsAccompagnees.svelte';
  import { profilChargé, profilStore } from '@identification/profil.store';
  import Bouton from '@ui/Bouton.svelte';
  import Lien from '@ui/Lien.svelte';

  import IllustrationEncart from './IllustrationEncart.svelte';

  let afficheEncartParcours = $state(true);

  const ferme = () => {
    afficheEncartParcours = false;
  };

  const pasDeParcours = $derived($profilChargé && !$profilStore?.parcoursSecurisation.parcoursActuel);
</script>

{#if afficheEncartParcours && pasDeParcours}
  <section class="encart" aria-labelledby="titre-encart-parcours-allege">
    <div class="fermeture">
      <Bouton
        libelle="Fermer"
        taille="sm"
        type="tertiaire-sans-bordure"
        icone="close-line"
        iconeSeule
        surClic={ferme}
      />
    </div>

    <div class="contenu">
      <div class="badge">
        <BadgeOrganisationsAccompagnées taille="md" />
      </div>
      <h2 id="titre-encart-parcours-allege">Votre cyber&shy;sécurité décolle en 12 mesures</h2>
      <p>
        12 mesures pensées pour les non-spécialistes, applicables en quelques minutes pour commencer à renforcer votre
        cyber&shy;sécurité et prendre votre Cyberdépart&#8239;!
      </p>
      <div class="action">
        <Lien
          apparence="bouton"
          href="/modules/1?pageSource=catalogue-encart-lien-vers-parcours-cyberdepart"
          libelle="Je commence à sécuriser"
          taille="md"
          icone="arrow-right-circle-fill"
          iconeADroite
          etire
        />
      </div>
    </div>

    <IllustrationEncart />
  </section>
{/if}

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .encart {
    --largeur-illustration-portrait: 10rem;

    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: grid;
    gap: 1.5rem;
    margin-bottom: 2rem;
    padding: 1.5rem 4rem 1.5rem 1.5rem;
    background: var(--brown-cafe-creme-975, #fbf6ed);

    @include a-partir-de(xs2) {
      padding: 2rem 3rem 2rem 2rem;
    }

    @include a-partir-de(md) {
      grid-template-columns: minmax(0, 1fr) var(--largeur-illustration-portrait);
      align-items: center;
      padding-inline-end: 4.5rem;
    }

    @include a-partir-de(lg) {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr);
    }
  }

  .fermeture {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-end: 0.5rem;
    z-index: 1;
  }

  .contenu {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    min-width: 0;
  }

  .badge {
    max-width: min(100%, 11.5rem);

    @include a-partir-de(xs2) {
      max-width: 100%;
    }
  }

  h2 {
    margin: 0;
    font-size: 1.5rem;
    line-height: 2rem;

    @include a-partir-de(xs2) {
      font-size: 1.75rem;
      line-height: 2.25rem;
    }
  }

  p {
    margin: 0;
    line-height: 1.5rem;
    color: var(--text-default-grey);
  }

  .action {
    width: 100%;
    margin-top: 0.75rem;
    text-align: center;

    @include a-partir-de(xs2) {
      width: fit-content;
      max-width: 100%;
    }
  }
</style>
