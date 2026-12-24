<script lang="ts">
  import CarrouselTuiles from '@ui/CarrouselTuiles.svelte';
  import Tuile from '@ui/Tuile.svelte';

  const { mode = 'complet' }: { mode?: 'compact' | 'complet' } = $props();
  const tailleImage = $derived(mode === 'compact' ? '40' : '80');
  const compact = $derived(mode === 'compact');
</script>

<h2 class="fr-h4 {mode}">Trouvez les interlocuteurs et dispositifs pour vous soutenir dans vos efforts.</h2>

<div class="carrousel {mode}">
  <CarrouselTuiles libellé="Trouvez les interlocuteurs et dispositifs pour vous soutenir dans vos efforts.">
    <Tuile
      titre="Contacts cyber"
      description="Des contacts cyber de proximité pour vous orienter et répondre à vos questions."
      href="/contacts"
      {compact}
      élargi
    >
      {#snippet illustration()}
        <img src="/assets/images/trois-mains-croisees.svg" width={tailleImage} height={tailleImage} alt="" />
      {/snippet}
    </Tuile>
    <Tuile
      titre="Prestataires qualifiés et labellisés"
      description="Tous les prestataires de confiance et produits/services qualifiés et labellisés afin de vous accompagner sur vos différents enjeux cyber."
      href="/prestataires-labellises"
      {compact}
      élargi
    >
      {#snippet illustration()}
        <img src="/assets/images/coche-rouge-dans-cercle-bleu.svg" alt="" />
      {/snippet}
    </Tuile>
    <Tuile
      titre="Financements cyber"
      description="Bénéficiez d'accompagnements financés ou de subventions pour renforcer la maturité cyber de votre organisation."
      href="/financements"
      {compact}
      élargi
    >
      {#snippet illustration()}
        <img src="/assets/images/piles-de-pieces.svg" width={tailleImage} height={tailleImage} alt="" />
      {/snippet}
    </Tuile>
  </CarrouselTuiles>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  h2.complet {
    text-align: center;
    margin-bottom: 48px;
    margin-inline: auto;
    @include a-partir-de(lg) {
      max-width: 66%;
    }
  }

  h2.compact {
    margin-bottom: 2rem;
  }

  .carrousel {
    padding-block-end: 48px;
    margin-top: 24px;

    &.compact {
      img {
        width: 40px;
        height: 40px;
      }
    }

    &.complet {
      img {
        width: 80px;
        height: 80px;
      }
    }

    :global(.tuile) {
      flex: 1 0 254px;
      scroll-snap-align: center;

      @include a-partir-de(lg) {
        flex: 1 0 241px;
      }
    }
  }
</style>
