<script lang="ts">
  /* eslint-disable svelte/no-at-html-tags */

  import { aseptiseHtml } from '@plateforme/aseptisationDuHtml';

  import {
    Regulation,
    type ResultatEligibilite,
  } from '../../../../../back/src/metier/nis2-simulateur/Regulation.definitions';
  import { description, titres } from './TamponResultat.textes';

  interface Props {
    resultat: ResultatEligibilite;
  }

  let { resultat }: Props = $props();
</script>

<div class="tampon" class:eligible={resultat.regulation === Regulation.Regule}>
  <h4 class="resume">
    {@html aseptiseHtml(titres[resultat.regulation][resultat.typeEntite])}
  </h4>
  <p class="texte-detail-sm">{@html aseptiseHtml(description[resultat.regulation])}</p>
  <p class="texte-mention-xs">
    Ce simulateur ne se substitue pas à une analyse approfondie (notamment d’ordre juridique) dont la responsabilité
    revient à l’entité elle-même.
  </p>
</div>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;

  .tampon {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    background-color: var(--background-alt-grey);

    @include a-partir-de(lg) {
      padding: 2rem;
    }

    h4,
    p {
      margin-bottom: 0;
    }
  }

  .eligible {
    background-color: var(--background-contrast-success);

    h4,
    p {
      color: var(--text-default-success);
    }
  }
</style>
