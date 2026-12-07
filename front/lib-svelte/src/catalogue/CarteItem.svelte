<script lang="ts">
  import { decodeEntiteHtml } from '@plateforme/aseptisationDuHtml';
  import { enPropriétéWebC } from '@plateforme/webComponent';
  import BoutonFavori from '@favoris/BoutonFavori.svelte';

  import type { ItemCyber } from './Catalogue.types';
  import type { Guide } from './Guide.types';
  import HeaderBadge from './HeaderBadge.svelte';

  interface Props {
    item: ItemCyber | Guide;
    avecBoutonFavori?: boolean;
    baliseTitre?: 'h2' | 'h3';
  }

  let { item, avecBoutonFavori = false, baliseTitre = 'h3' }: Props = $props();

  const LONGUEUR_MAX_DESCRIPTION = 54;

  const estGuide = $derived(item.type === 'Guide');

  // Calcul du lien
  const lien = $derived(estGuide ? item.id : (item.lienInterne ?? (item as ItemCyber).lienExterne));
  const nouvelOnglet = $derived(!estGuide && !item.lienInterne);
  const sansLien = $derived(!lien);

  // Contenu de la carte
  const titre = $derived((estGuide ? item.nom : item.description).replaceAll('&nbsp;', '\u00A0'));
  const titreCoupe = $derived(
    titre.length > LONGUEUR_MAX_DESCRIPTION ? titre.slice(0, LONGUEUR_MAX_DESCRIPTION) + '…' : titre
  );

  const image = $derived(
    estGuide
      ? (item as Guide).illustration.petite
      : `/assets/images/illustrations-services/${(item as ItemCyber).illustration}`
  );

  const altImage = $derived(estGuide ? 'Illustration du guide' : 'Illustration du service');
  const detailHaut = $derived(estGuide ? (item as Guide).thematique : decodeEntiteHtml(item.nom));
  const detailBas = $derived(estGuide ? (item as Guide).dateMiseAJourFormatee : undefined);

  // Props analytics
  const dataSource = $derived(estGuide ? 'Guide' : 'Catalogue');
  const dataCible = $derived(item.nom);
</script>

<div class="carte-item">
  <dsfr-card
    actionMarkup="a"
    blank={nouvelOnglet}
    data-cible={dataCible}
    data-source={dataSource}
    detailEnd={detailBas}
    detailStart={detailHaut}
    enlarge
    hasDescription={false}
    hasDetailEnd={!!detailBas || item.sources || item.tagsSpecifiques}
    hasDetailStart={!!detailHaut}
    hasHeaderBadge
    href={lien}
    markup={baliseTitre}
    noLink={sansLien}
    size="sm"
    title={titreCoupe}
  >
    <div slot="headerbadges">
      <HeaderBadge {item} />
    </div>

    {#if image}
      <img loading="lazy" src={image} alt={altImage} slot="image" class="illustration" width="311" height="150" />
    {/if}

    <div slot="seo">
      <svelte:element this={baliseTitre}>
        <a href={lien}>{titre}</a>
      </svelte:element>
    </div>

    {#if item.sources || item.tagsSpecifiques}
      <div slot="contentend">
        {#if item.tagsSpecifiques}
          <dsfr-tags-group
            tags={enPropriétéWebC(
              item.tagsSpecifiques.map((tag) => ({ label: tag, id: tag, 'has-icon': true, icon: 'government-line' }))
            )}
            size="sm"
            groupMarkup="span"
            hasIcon
          ></dsfr-tags-group>
        {/if}
        {#if item.sources}
          <dsfr-tags-group
            tags={enPropriétéWebC(item.sources.map((source) => ({ label: source, id: source })))}
            size="sm"
            groupMarkup="span"
          ></dsfr-tags-group>
        {/if}
      </div>
    {/if}
  </dsfr-card>
  {#if avecBoutonFavori}
    <div class="encart-actions">
      <BoutonFavori idItem={item.id} avecTexte taille="sm" />
    </div>
  {/if}
</div>

<style lang="scss">
  .carte-item {
    display: flex;
    flex-direction: column;

    dsfr-card {
      flex: 1;
    }

    .illustration {
      width: 100%;
      object-fit: cover;
      object-position: top;
      max-height: 150px;
    }

    .encart-actions {
      display: flex;
      border: 1px solid var(--border-default-grey);
      background-color: var(--background-default-grey);
      border-top-width: 0;
    }
  }
</style>
