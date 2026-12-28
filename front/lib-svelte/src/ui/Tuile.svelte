<script lang="ts">
  import DsfrTile from '@lab-anssi/ui-kit/dsfr/DsfrTile.svelte';
  import { untrack, type Snippet } from 'svelte';

  // Une description enrichie apparaît au-dessus du titre, une description textuelle en dessous.
  type Props = {
    description?: Snippet | string;
    élargi?: boolean;
    horizontal?: boolean;
    href?: string;
    compact?: boolean;
    illustration?: Snippet;
    titre: string;
    pictogramme?: string;
    taille?: 'sm' | 'md';
    niveauTitre?: 2 | 3;
    sansLien?: boolean;
  };

  let {
    description: descriptionInitiale,
    élargi: enlarge = false,
    horizontal,
    href,
    compact: compactInitial,
    illustration,
    titre: title,
    pictogramme: pictogram,
    taille: size,
    niveauTitre = 3,
    sansLien = false,
  }: Props = $props();

  const compact = untrack(() => compactInitial);
  const description = untrack(() => (typeof descriptionInitiale === 'string' ? descriptionInitiale : undefined));
  const descriptionSnippet = untrack(() => typeof descriptionInitiale !== 'string' && descriptionInitiale);

  const hasDescription = $derived(Boolean(descriptionInitiale) && !compact);
  const actionMarkup: 'a' | 'false' = $derived(href ? 'a' : 'false');

  horizontal ??= compact;
  size ??= compact ? 'sm' : undefined; // garde la taille par défaut

  const propriétés = $derived({
    title,
    description,
    hasDescription,
    enlarge,
    pictogramName: pictogram,
    horizontal,
    size,
    actionMarkup,
    href,
    markupLevel: niveauTitre,
    noLink: sansLien,
  });
</script>

<div class="tuile">
  {#if illustration && descriptionSnippet}
    <DsfrTile {...propriétés}>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <span slot="pictogram">{@render illustration()}</span>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <span slot="description">{@render descriptionSnippet()}</span>
    </DsfrTile>
  {:else if illustration}
    <DsfrTile {...propriétés}>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <span slot="pictogram">{@render illustration()}</span>
    </DsfrTile>
  {:else if descriptionSnippet}
    <DsfrTile {...propriétés}>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <span slot="description">{@render descriptionSnippet()}</span>
    </DsfrTile>
  {:else}
    <DsfrTile {...propriétés} />
  {/if}
</div>
