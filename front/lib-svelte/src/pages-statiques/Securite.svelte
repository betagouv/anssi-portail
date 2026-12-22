<script lang="ts">
  import ResumePssi from '@lab-anssi/ui-kit/composants/ResumePssi.svelte';

  import PageStatique from '@ui/PageStatique.svelte';
</script>

<PageStatique titre="Sécurité">
  <!-- Le contenu de l'encart est restitué en texte pour les lecteurs d'écran : l'image est décorative -->
  <div class="sr-only">
    <p>Homologation&nbsp;: MesServicesCyber</p>
    <ul>
      <li>Organisation responsable&nbsp;: AGENCE NATIONALE DE LA SECURITE DES SYSTEMES D'INFORMATION (ANSSI)</li>
      <li>Date d'homologation&nbsp;: 12/03/2026</li>
      <li>Durée et échéance de l'homologation&nbsp;: 1 an | 12/03/2027</li>
    </ul>
  </div>
  <picture>
    <source media="(min-width: 992px)" srcset="/assets/images/encart-homologation/encartHomologation.desktop.avif" />
    <source media="(min-width: 576px)" srcset="/assets/images/encart-homologation/encartHomologation.tablette.avif" />
    <img class="encart-homologation" src="/assets/images/encart-homologation/encartHomologation.mobile.avif" alt="" />
  </picture>

  <ResumePssi nomService="MesServicesCyber" />
</PageStatique>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;

  img.encart-homologation {
    width: 100%;

    @include a-partir-de(sm) {
      display: block;
    }
  }
</style>
