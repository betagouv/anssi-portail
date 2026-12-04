<script lang="ts">
  import PageEditoriale from '$lib/editorial/PageEditoriale.svelte';
</script>

<PageEditoriale titre="Sécurité">
  <img
    class="encart-homologation encart-desktop"
    src="/assets/images/encart-homologation/encartHomologation.desktop.avif"
    alt="Encart d'homologation de MesServicesCyber"
  />
  <img
    class="encart-homologation encart-tablette"
    src="/assets/images/encart-homologation/encartHomologation.tablette.avif"
    alt="Encart d'homologation de MesServicesCyber"
  />
  <img
    class="encart-homologation encart-mobile"
    src="/assets/images/encart-homologation/encartHomologation.mobile.avif"
    alt="Encart d'homologation de MesServicesCyber"
  />

  <lab-anssi-resume-pssi nomService="MesServicesCyber"></lab-anssi-resume-pssi>
</PageEditoriale>

<style lang="scss">
  @use 'responsive' as *;

  img.encart-homologation {
    width: 100%;

    &.encart-tablette,
    &.encart-desktop {
      display: none;
    }

    @include a-partir-de(sm) {
      &.encart-tablette {
        display: block;
      }
      &.encart-mobile {
        display: none;
      }
    }
    @include a-partir-de(lg) {
      &.encart-desktop {
        display: block;
      }
      &.encart-tablette,
      &.encart-mobile {
        display: none;
      }
    }
  }
</style>
