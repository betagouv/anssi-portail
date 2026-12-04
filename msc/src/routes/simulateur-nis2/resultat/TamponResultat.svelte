<script lang="ts">
  /* eslint-disable svelte/no-at-html-tags */

  import { description, titres } from '$msc/nis2-simulateur/resultat/TamponResultat.textes';

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';

  import { type ResultatEligibilite } from '../../../../../back/src/metier/nis2-simulateur/Regulation.definitions';

  interface Props {
    resultat: ResultatEligibilite;
  }

  let { resultat }: Props = $props();
</script>

<div class="tampon" class:eligible={resultat.regulation === 'Regule'}>
  <h2 class="resume fr-h4">
    {@html aseptiseHtml(titres[resultat.regulation][resultat.typeEntite])}
  </h2>
  <p class="texte-detail-sm">{@html aseptiseHtml(description)}</p>
  <p class="texte-mention-xs">
    Ce simulateur ne se substitue pas à une analyse approfondie (notamment d’ordre juridique) dont la responsabilité
    revient à l’entité elle-même.
  </p>
</div>

<style lang="scss">
  @use '../../../../../front/assets/styles/responsive' as *;

  .tampon {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    background-color: var(--background-alt-grey);

    @include a-partir-de(lg) {
      padding: 2rem;
    }

    h2,
    p {
      margin-bottom: 0;
    }
  }

  .eligible {
    background-color: var(--background-contrast-success);

    h2,
    p {
      color: var(--text-default-success);
    }
  }
</style>
