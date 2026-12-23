<script lang="ts">
  import Lien from './Lien.svelte';

  type Props = {
    titre: string;
    description: string;
    href: string;
    libelle: string;
    illustration: string;
  };

  const { titre, description, href, libelle, illustration }: Props = $props();
</script>

<div class="dsfr-container">
  <div class="contenu-section">
    <h1 class="fr-h2">{titre}</h1>
    <p class="texte-chapo-xl">{description}</p>
    <div class="action">
      <Lien apparence="bouton" {href} {libelle} />
    </div>
    <picture>
      <img src={illustration} alt="" />
    </picture>
  </div>
</div>

<style lang="scss">
  @use '../../assets/styles/responsive' as *;

  .dsfr-container {
    .contenu-section {
      margin: 6rem 0;

      h1 {
        margin-bottom: 0.5rem;
      }

      p {
        margin-bottom: 1.5rem;
      }

      .action {
        margin-bottom: 1.5rem;
      }

      picture,
      picture img {
        display: block;
        height: auto;
        margin: 0 auto;
        width: clamp(288px, 100%, 588px);
      }
    }
  }

  @include a-partir-de(lg) {
    .dsfr-container {
      .contenu-section {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        grid-template-rows: 1fr repeat(3, auto) 1fr;
        grid-template-areas:
          'avant illustration'
          'titre illustration'
          'texte illustration'
          'actions illustration'
          'apres illustration';
        gap: 0 1.5rem;

        h1 {
          grid-area: titre;
        }

        p {
          grid-area: texte;
        }

        .action {
          grid-area: actions;
          margin-bottom: 0;
        }

        picture {
          grid-area: illustration;
          align-self: center;
        }
      }
    }
  }
</style>
