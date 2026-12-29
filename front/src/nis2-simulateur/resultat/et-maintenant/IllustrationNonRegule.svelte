<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';
</script>

<div class="illustration" aria-hidden="true">
  <div class="photo">
    <img src="/assets/images/simulateur-nis2/apercu-cyberdepart.avif" alt="" />
  </div>
  <img class="ecusson" src="/assets/images/simulateur-nis2/ecusson-cyberdepart.svg" alt="" />
  <img class="trace" src="/assets/images/simulateur-nis2/trace-cyberdepart.svg" alt="" />
  <img class="point" src="/assets/images/simulateur-nis2/point-cyberdepart.svg" alt="" />
  <div class="bulle">
    <DsfrBadge label="Sécurité renforcée" type="status" status="success" size="sm" />
    <span>Faire face aux incidents et aux crises</span>
    <img class="pointe" src="/assets/images/simulateur-nis2/pointe-cyberdepart.svg" alt="" />
  </div>
</div>

<style lang="scss">
  .illustration {
    position: relative;
    container-type: inline-size;
    justify-self: center;
    width: min(100%, 369px);
    aspect-ratio: 369 / 250;

    .photo,
    .ecusson,
    .trace,
    .point,
    .bulle {
      position: absolute;
    }

    .photo {
      inset: 10% 14.6%;
      border-radius: 0.5rem;
      overflow: hidden;

      img {
        position: absolute;
        top: -108.28%;
        left: -49.28%;
        width: 188.28%;
        height: 277.8%;
        max-width: none;
      }

      &::after {
        content: '';
        position: absolute;
        inset: 0;
        background: rgb(255 255 255 / 10%);
      }
    }

    .ecusson {
      top: -0.6%;
      left: 63.3%;
      width: 31.2%;
    }

    .trace {
      top: 21%;
      left: 9.6%;
      width: 23.7%;
      transform: translate(-50%, -50%) rotate(112.59deg);
    }

    .point {
      top: 45.5%;
      left: 4.3%;
      width: 2.85%;
    }

    .bulle {
      top: 73.2%;
      left: 1.1%;
      display: grid;
      justify-items: start;
      gap: min(5.3px, 1.44cqw);
      max-width: 98%;
      padding: min(10.6px, 2.87cqw);
      border-radius: 0.4375rem;
      background: var(--background-default-grey);
      box-shadow: var(--lifted-shadow);
      color: var(--text-label-grey);
      font-size: clamp(0.625rem, 3.36cqw, 0.775rem);
      font-weight: 700;
      line-height: 1.33rem;

      .pointe {
        position: absolute;
        right: 12%;
        bottom: calc(100% - 1px);
        width: min(9.2px, 3cqw);
      }
    }
  }
</style>
