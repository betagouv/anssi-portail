<script lang="ts">
  import DsfrModal from '@lab-anssi/ui-kit/dsfr/DsfrModal.svelte';

  import type { ItemCyber } from '../Catalogue.types';

  type Props = { item: ItemCyber };

  const { item }: Props = $props();
  let vidéo = $state<string>();
</script>

<section class="cible" id="cible">
  <h2>Qui peut utiliser ce service&#8239;?</h2>
  <div>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- HTML éditorial versionné sous back/src/infra/items-cyber. -->
    {@html item.cibleHtml ?? ''}
  </div>

  <div class="cartes">
    {#each item.liens ?? [] as lien (lien.lien)}
      {#snippet contenuCarte()}
        <div class="illustration">
          <img src={'/assets/images/illustrations-services/' + lien.illustration} alt="" />
        </div>
        <span>{lien.titre}</span>
      {/snippet}
      <div class={['carte lien', { video: lien.video }]}>
        {#if lien.video}
          <button type="button" onclick={() => (vidéo = lien.lien)}>
            {@render contenuCarte()}
          </button>
        {:else}
          <a href={lien.lien} target="_blank">
            {@render contenuCarte()}
          </a>
        {/if}
      </div>
    {/each}
  </div>
  {#if vidéo}
    <DsfrModal id="modale-video" title="Présentation vidéo" size="lg" opened onclose={() => (vidéo = undefined)}>
      <video controls autoplay muted>
        <source src={vidéo} />
      </video>
    </DsfrModal>
  {/if}
</section>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use './titres-section';

  .cible {
    margin-bottom: 8px;
  }

  .cartes {
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
    margin-top: 40px;
  }

  .carte.lien {
    display: flex;
    width: 286px;
    flex-direction: column;
    border: 1px solid var(--border-default-grey);
    border-radius: 8px;

    @include a-partir-de(md) {
      width: 320px;
    }

    .illustration {
      display: flex;
      height: 168px;
      align-items: center;
      justify-content: center;
      padding: 0 34px;

      img {
        width: 100%;
      }
    }

    &.video {
      .illustration {
        position: relative;
      }

      .illustration::after {
        content: '';
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.35) url('/assets/images/icone-video.svg') no-repeat center;
        background-size: 60px 60px;
        border-radius: 8px 8px 0 0;
      }
    }

    a,
    button {
      display: flex;
      flex-direction: column;
      color: var(--noir);
      font-size: 1.25rem;
      font-weight: bold;
      line-height: 1.75rem;
      flex: 1;
      align-items: stretch;
      cursor: pointer;
      text-decoration: none;
      width: auto;
      border: none;

      span {
        display: flex;
        padding: 24px;
        flex: 1;
      }
    }

    a {
      gap: 0;

      &:after {
        align-self: end;
        margin: 0 24px 24px 0;
      }
    }

    button {
      padding: 0;
      background-color: transparent;
      text-align: left;
    }
  }

  video {
    display: block;
    width: 100%;
  }
</style>
