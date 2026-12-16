<script lang="ts">
  import BoutonFavori from '@favoris/BoutonFavori.svelte';
  import Lien from '@ui/Lien.svelte';

  import type { ItemCyber } from '../Catalogue.types';
  import PopoverReflexesCyber from '../guides/PopoverLienVersParcoursAllegePourReflexesCyber.svelte';

  type Props = { item: ItemCyber; image: string };

  const { item, image }: Props = $props();
</script>

<section class="explication" id="explication">
  <img src={image} width="868" height="auto" alt="Capture d’écran" />
  <div class="actions">
    <BoutonFavori idItem={item.id} />
  </div>
  <h2>De quoi s'agit-il&#8239;?</h2>
  <div>
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- HTML éditorial versionné sous back/src/infra/items-cyber. -->
    {@html item.contenuHtml ?? ''}
    {#if item.id === '/ressources/reflexes-cyber'}
      <PopoverReflexesCyber />
    {/if}
  </div>
  {#if item.lienExterne}
    <Lien
      classe="lien-externe-produit"
      href={item.lienExterne}
      blank
      apparence="bouton"
      source="Page produit"
      cible={item.nom}
      libelle="Accéder au service"
      taille="lg"
    />
  {/if}
</section>

<style lang="scss">
  @use '../../../../assets/styles/responsive' as *;
  @use './titres-section';

  .explication {
    padding: 0 0 8px;

    .actions {
      float: right;
    }

    @include a-partir-de(xxl) {
      h2 {
        margin-top: 0;
      }
    }

    img {
      width: 100%;

      @include a-partir-de(lg) {
        display: none;
      }
    }

    // Les éléments issus de {@html} ne portent pas la classe CSS de Svelte.
    :global(table) {
      width: 100%;
      min-width: 36rem;
      table-layout: fixed;
      border-collapse: collapse;
      border: 1px solid var(--border-default-grey);
      font-family: 'Marianne', arial, sans-serif;
      font-size: 0.875rem;
      line-height: 1.25rem;
      color: var(--text-default-grey);
      background-color: #fff;
      caption-side: top;

      @include a-partir-de(sm) {
        font-size: 1rem;
        line-height: 1.5rem;
      }

      @include a-partir-de(md) {
        min-width: 0; // le tableau tient dans la page, plus de défilement
      }
    }

    :global(caption) {
      text-align: left;
      font-weight: 700;
      font-size: 1rem;
      line-height: 1.5rem;
      padding-bottom: 0.75rem;

      @include a-partir-de(md) {
        font-size: 1.125rem;
        line-height: 1.75rem;
        padding-bottom: 1rem;
      }
    }

    :global(th),
    :global(td) {
      padding: 0.5rem 0.75rem;
      text-align: left;
      vertical-align: top;
      overflow-wrap: anywhere;
      border-inline: 1px solid var(--border-default-grey);

      @include a-partir-de(sm) {
        padding: 0.75rem 1rem;
      }

      @include a-partir-de(lg) {
        padding: 1rem 1.5rem;
      }
    }

    :global(thead th) {
      background-color: var(--background-contrast-grey);
      font-weight: 700;
      border-bottom: 2px solid var(--border-plain-grey);

      // 1ère colonne étroite, les 2 autres se partagent le reste (42,5 % chacune)
      &:first-child {
        width: 15%;
      }
    }

    :global(tbody th),
    :global(tbody td) {
      border-bottom: 1px solid var(--border-default-grey);
    }

    // Première colonne en en-tête de ligne
    :global(tbody td:first-child),
    :global(tbody th[scope='row']) {
      font-weight: 700;
      background-color: var(--background-contrast-grey);
    }
  }
</style>
