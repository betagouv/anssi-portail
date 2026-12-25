<script lang="ts">
  import { decodeEntiteHtml } from '@plateforme/aseptisationDuHtml';
  import BoutonFavori from '@favoris/BoutonFavori.svelte';
  import Carte from '@ui/Carte.svelte';
  import GroupeDeTags from '@ui/GroupeDeTags.svelte';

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
  const aUnLienInterne = $derived(item.type === 'Guide' || item.contenuHtml !== undefined);
  const lien = $derived(aUnLienInterne ? item.id : (item as ItemCyber).lienExterne);
  const nouvelOnglet = $derived(!aUnLienInterne);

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

  const detailHaut = $derived(estGuide ? (item as Guide).thematique : decodeEntiteHtml(item.nom));
  const detailBas = $derived(estGuide ? (item as Guide).dateMiseAJourFormatee : undefined);

  // Props analytics
  const dataSource = $derived(estGuide ? 'Guide' : 'Catalogue');
  const dataCible = $derived(item.nom);
</script>

{#snippet titreTronqué()}
  <span aria-hidden="true">{titreCoupe}</span>
  <span class="sr-only">{titre}</span>
{/snippet}

<div class="carte-item">
  {#snippet complément()}
    {#if item.tagsSpecifiques}
      <GroupeDeTags
        tags={item.tagsSpecifiques.map((tag) => ({ label: tag, icon: 'government-line' }))}
        taille="sm"
        balise="div"
      />
    {/if}
    {#if item.sources}
      <GroupeDeTags tags={item.sources.map((source) => ({ label: source }))} taille="sm" balise="div" />
    {/if}
  {/snippet}

  <Carte
    complément={item.sources || item.tagsSpecifiques ? complément : undefined}
    {nouvelOnglet}
    cible={dataCible}
    source={dataSource}
    détailBas={detailBas}
    détailHaut={detailHaut}
    href={lien}
    niveauTitre={baliseTitre}
    taille="sm"
    {titre}
    titrePersonnalisé={titre !== titreCoupe ? titreTronqué : undefined}
  >
    {#snippet badgesEnTête()}
      <HeaderBadge {item} />
    {/snippet}

    {#snippet illustration()}
      {#if image}
        <img loading="lazy" src={image} alt="" class="illustration" width="311" height="150" />
      {/if}
    {/snippet}
  </Carte>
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
