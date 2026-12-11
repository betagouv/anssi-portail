<script lang="ts">
  import { DsfrCard, DsfrTag } from '@lab-anssi/ui-kit';

  import { decodeEntiteHtml } from '@plateforme/aseptisationDuHtml';
  import BoutonFavori from '$lib/favoris/BoutonFavori.svelte';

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
  <div class="carte" data-cible={dataCible} data-source={dataSource}>
    <DsfrCard
      actionMarkup="a"
      blank={nouvelOnglet}
      detailEnd={detailBas}
      detailStart={detailHaut}
      enlarge
      hasDescription={false}
      hasDetailEnd={!!(detailBas || item.sources?.length || item.tagsSpecifiques?.length)}
      hasDetailStart={!!detailHaut}
      hasHeaderBadge
      href={lien}
      markup={baliseTitre}
      noLink={sansLien}
      size="sm"
      actionTitle={nouvelOnglet ? titre + ' - nouvelle fenêtre' : titre}
      title={titreCoupe}
    >
      <div class:badge-service={!estGuide} slot="headerbadges">
        <HeaderBadge {item} />
      </div>

      <img loading="lazy" src={image} alt={altImage} slot="image" class="illustration" width="311" height="150" />

      <div slot="contentend" class="tags">
        {#each item.tagsSpecifiques ?? [] as tag (tag)}
          <DsfrTag label={tag} size="sm" hasIcon icon="government-line" />
        {/each}
        {#each item.sources ?? [] as source (source)}
          <DsfrTag label={source} size="sm" />
        {/each}
      </div>
    </DsfrCard>
  </div>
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

    .carte {
      flex: 1;
    }

    .badge-service {
      position: absolute;
      inset: 0 auto auto 0;
      padding: 0.75rem;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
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
