<script lang="ts">
  const dossier = '/assets/images/catalogue/encart-parcours';
</script>

<div class="illustration" aria-hidden="true">
  <div class="fond"></div>
  <div class="cadre">
    <div class="composition">
      <div class="photo">
        <img src={`${dossier}/personne-de-dos-open-space.avif`} width="2000" height="2270" alt="" />
      </div>

      <div class="infobulle">
        <div class="statut">
          <img src={`${dossier}/succes.svg`} alt="" />
          Sécurité renforcée
        </div>
        <span>Faire face aux incidents et aux crises</span>
        <img class="pointe" src={`${dossier}/pointe-infobulle.svg`} alt="" />
      </div>

      <img class="badge" src={`${dossier}/badge-cyberdepart.svg`} alt="" />
      <img class="trace" src={`${dossier}/trace.svg`} alt="" />
    </div>
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  .illustration {
    display: grid;
    place-items: center;
    min-inline-size: 0;

    @include a-partir-de(md) {
      justify-items: end;
    }
  }

  .fond {
    position: absolute;
    inset: 0;
    overflow: hidden;
    z-index: -1;

    &::before {
      content: '';
      position: absolute;
      inline-size: 1245.69px;
      block-size: 1053.77px;
      inset-block-start: -354px;
      inset-inline-start: -93px;
      background: url('/assets/images/motif-fond-heros-cafe-creme.avif') 0 0 / 100% 100% no-repeat;
      opacity: calc(2 / 3);
      transform: rotate(14.02deg);
    }
  }

  .cadre {
    container-type: inline-size;
  }

  .composition {
    position: relative;
  }

  .photo {
    position: absolute;
    overflow: hidden;
    border-radius: 0.5rem;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgb(255 255 255 / 10%);
    }

    img {
      position: absolute;
      max-inline-size: none;
    }
  }

  .infobulle {
    position: absolute;
    box-sizing: border-box;
    display: grid;
    justify-items: start;
    border-radius: 0.375rem;
    background: var(--background-default-grey);
    box-shadow: 0 4px 7px rgb(0 0 18 / 16%);
    color: var(--text-label-grey);
    font-weight: 700;
  }

  .statut {
    display: flex;
    align-items: center;
    gap: 0.3em;
    padding-inline: 0.35em;
    border-radius: 0.25em;
    background: var(--background-contrast-success);
    color: var(--text-default-success);
    font-size: 0.76em;
    line-height: 1.67;
    text-transform: uppercase;
    white-space: nowrap;

    img {
      inline-size: 1em;
    }
  }

  .pointe {
    position: absolute;
  }

  .badge,
  .trace {
    position: absolute;
  }

  .trace {
    transform: rotate(-69.6deg);
  }

  @mixin portrait {
    .cadre {
      inline-size: min(100%, var(--largeur-illustration-portrait));
    }

    .composition {
      aspect-ratio: 200 / 260;
    }

    .photo {
      inset: 6.15% 0;

      img {
        inset-block-start: -31.05%;
        inset-inline-start: -23.09%;
        inline-size: 146.18%;
        block-size: 145.54%;
      }
    }

    .infobulle {
      inset-block-start: 0;
      inset-inline-start: 11%;
      inline-size: 77.5%;
      gap: 1.5cqi;
      padding: 4.565cqi 4.565cqi 3.045cqi;
      font-size: 6cqi;
      line-height: 10cqi;
    }

    .pointe {
      inset-block-start: calc(100% - 1px);
      inset-block-end: auto;
      inset-inline-start: 77%;
      inline-size: 5.87cqi;
      transform: scaleY(-1);
    }

    .badge {
      inset-block-start: 71.15%;
      inset-inline-start: 24.6%;
      inline-size: 55.65%;
    }

    .trace {
      inset-block-start: 83.75%;
      inset-inline-start: 11.32%;
      inline-size: 16.56%;
    }
  }

  @mixin paysage {
    .cadre {
      inline-size: min(100%, 22.25rem);
    }

    .composition {
      aspect-ratio: 356 / 228;
    }

    .photo {
      inset: 0 0 0 14%;

      img {
        inset-block-start: -70.97%;
        inset-inline-start: 0;
        inline-size: 126.41%;
        block-size: 192.56%;
      }
    }

    .infobulle {
      inset-block-start: 63.16%;
      inset-inline-start: 0;
      inline-size: 65.73%;
      gap: 0.84cqi;
      padding: 2.56cqi 2.56cqi 1.71cqi;
      font-size: 3.37cqi;
      line-height: 5.62cqi;
    }

    .pointe {
      inset-block-start: auto;
      inset-block-end: calc(100% - 1px);
      inset-inline-start: 84%;
      inline-size: 3.3cqi;
      transform: none;
    }

    .badge {
      inset-block-start: 8.98%;
      inset-inline-start: 8.06%;
      inline-size: 31.27%;
    }

    .trace {
      inset-block-start: 23.3%;
      inset-inline-start: 0.6%;
      inline-size: 9.3%;
    }
  }

  @include portrait;

  @include a-partir-de(sm) {
    @include paysage;
  }

  @include a-partir-de(md) {
    @include portrait;
  }

  @include a-partir-de(lg) {
    @include paysage;
  }
</style>
