<dsfr-container>
  <div class="contenu-section maintenance">
    <h2>MesServicesCyber est actuellement en maintenance.</h2>
    <p>Nous nous excusons pour la gêne occasionnée. Veuillez réessayer d’ici quelques minutes.</p>
    <img src="/assets/images/maintenance.svg" alt="" />
  </div>
</dsfr-container>

<style lang="scss">
  @use '../../styles/responsive' as *;

  dsfr-container {
    padding: 96px 0;

    .maintenance {
      display: grid;
      grid-template-areas: 'titre' 'texte' 'illustration';
      @include a-partir-de(lg) {
        grid-template-areas:
          'titre illustration'
          'texte illustration';
        column-gap: 24px;
        grid-template-columns: calc(50% - 12px);
      }

      h2 {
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
    }
  }
</style>
