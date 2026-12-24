<script lang="ts">
  import DsfrCard from '@lab-anssi/ui-kit/dsfr/DsfrCard.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    titre: string;
    titrePersonnalisé?: Snippet;
    niveauTitre?: 'h2' | 'h3';
    taille?: 'sm' | 'md';
    description?: string;
    détailHaut?: string;
    détailBas?: string;
    image?: string;
    texteAlternatif?: string;
    ratioImage?: '32x9';
    illustration?: Snippet;
    badgesEnTête?: Snippet;
    badges?: Snippet;
    complément?: Snippet;
    actions?: Snippet;
    href?: string;
    nouvelOnglet?: boolean;
    téléchargement?: boolean;
    sansIcône?: boolean;
    sansBordure?: boolean;
    horizontal?: boolean;
    proportionHorizontale?: 'tier';
    étendue?: boolean;
    surClic?: () => void;
    surEntrée?: () => void;
    surSortie?: () => void;
    source?: string;
    cible?: string;
  };

  const {
    titre,
    titrePersonnalisé,
    niveauTitre,
    taille,
    description,
    détailHaut,
    détailBas,
    image,
    texteAlternatif,
    ratioImage,
    illustration,
    badgesEnTête,
    badges,
    complément,
    actions,
    href,
    nouvelOnglet,
    téléchargement,
    sansIcône,
    sansBordure,
    horizontal,
    proportionHorizontale,
    étendue = !!href,
    surClic,
    surEntrée,
    surSortie,
    source,
    cible,
  }: Props = $props();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="carte-dsfr" data-source={source} data-cible={cible} onmouseenter={surEntrée} onmouseleave={surSortie}>
  <DsfrCard
    title={titre}
    titleSnippet={titrePersonnalisé}
    markup={niveauTitre}
    size={taille}
    {description}
    hasDescription={!!description}
    detailStart={détailHaut}
    hasDetailStart={!!détailHaut}
    detailEnd={détailBas}
    hasDetailEnd={!!détailBas || !!complément}
    src={image}
    alt={texteAlternatif}
    imageRatio={ratioImage}
    imageSnippet={illustration}
    hasHeaderBadge={!!badgesEnTête}
    headerbadgesSnippet={badgesEnTête}
    hasBadge={!!badges}
    badgesgroupSnippet={badges}
    contentendSnippet={complément}
    hasButtons={!!actions}
    buttonsgroupSnippet={actions}
    {href}
    blank={nouvelOnglet}
    actionTitle={nouvelOnglet ? `${titre} - nouvelle fenêtre` : undefined}
    actionMarkup={surClic ? 'button' : 'a'}
    onclick={surClic}
    noLink={!href && !surClic}
    enlarge={étendue}
    download={téléchargement}
    noIcon={sansIcône}
    variations={sansBordure ? 'no-border' : 'none'}
    {horizontal}
    horizontalProportion={proportionHorizontale}
  />
</div>

<style>
  .carte-dsfr {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-inline-size: 0;
  }
</style>
