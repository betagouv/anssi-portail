<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';
</script>

<div class="illustration" aria-hidden="true">
  <img class="photo" src="/assets/images/simulateur-nis2/parcours-securisation.avif" alt="" />
  <img class="trace" src="/assets/images/simulateur-nis2/trace.svg" alt="" />
  <img class="point" src="/assets/images/simulateur-nis2/point.svg" alt="" />
  <div class="alarme">
    <img src="/assets/images/simulateur-nis2/alarme.svg" alt="" />
  </div>
  <div class="bulle">
    <DsfrBadge type="status" status="info" size="sm" hasNoIcon>
      <img class="oeil" src="/assets/images/simulateur-nis2/oeil.svg" alt="" />
      Surveillance active
    </DsfrBadge>
    <span>Réduire son exposition à la menace cyber</span>
    <img class="pointe" src="/assets/images/simulateur-nis2/pointe.svg" alt="" />
  </div>
</div>

<style lang="scss">
  .illustration {
    position: relative;
    container-type: inline-size;
    align-self: center;
    width: min(100%, 554px);
    aspect-ratio: 554 / 310;
    margin-top: 2rem;

    .photo,
    .trace,
    .point,
    .alarme,
    .bulle {
      position: absolute;
    }

    .photo {
      inset: 4.8% auto auto 5.4%;
      width: 89%;
      height: 90.3%;
      border-radius: 0.75rem;
      object-fit: cover;
    }

    .trace {
      top: 0;
      right: 0;
      width: 19.3%;
    }

    .point {
      top: 40%;
      right: 1.9%;
      width: 2.4%;
    }

    .alarme,
    .bulle {
      background-color: var(--background-default-grey);
      box-shadow: var(--lifted-shadow);
    }

    .alarme {
      right: 0.3%;
      top: 64.8%;
      width: 11.5%;
      aspect-ratio: 1;
      border-radius: 50%;
      display: grid;
      place-items: center;

      img {
        width: 50%;
      }
    }

    .bulle {
      top: 8.4%;
      left: 0;
      max-width: 90%;
      display: grid;
      justify-items: start;
      gap: min(6px, 1.09cqw);
      padding: min(12px, 2.17cqw);
      border-radius: 0.5rem;
      color: var(--text-label-grey);
      font-size: clamp(0.625rem, 2.53cqw, 0.875rem);
      font-weight: 700;
      line-height: 1.5;

      .oeil {
        width: 0.75rem;
        margin-inline: -0.1875rem 0.25rem;
      }

      .pointe {
        position: absolute;
        top: calc(100% - 1px);
        left: 71%;
        width: min(10.37px, 3cqw);
      }
    }
  }
</style>
