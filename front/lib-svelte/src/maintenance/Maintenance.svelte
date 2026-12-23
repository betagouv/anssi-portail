<script lang="ts"></script>

<div class="dsfr-container">
  <div class="contenu-section maintenance">
    <h1 class="fr-h2">MesServicesCyber est actuellement en maintenance.</h1>
    <p>Nous nous excusons pour la gêne occasionnée. Veuillez réessayer d’ici quelques minutes.</p>
    <img src="/assets/images/maintenance.svg" alt="" />
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .dsfr-container {
    padding-block: 96px;
  }

  .maintenance {
    display: grid;
    grid-template-areas: 'titre' 'texte' 'illustration';

    @include a-partir-de(lg) {
      grid-template-areas:
        'titre illustration'
        'texte illustration';
      column-gap: 24px;
      grid-template-columns: repeat(2, 1fr);
    }
  }

  h1 {
    grid-area: titre;
    align-self: end;
    margin: 0 0 8px;
  }

  p {
    grid-area: texte;
    align-self: start;
    font-size: 1.25rem;
    line-height: 2rem;
    margin: 0 0 24px;
  }

  img {
    grid-area: illustration;
    width: 100%;
    max-width: 588px;
    justify-self: center;
  }
</style>
