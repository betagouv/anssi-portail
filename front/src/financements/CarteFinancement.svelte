<script lang="ts">
  import type { Badge } from '@ui/badge.type';
  import Carte from '@ui/Carte.svelte';
  import GroupeDeBadges from '@ui/GroupeDeBadges.svelte';
  import GroupeDeTags from '@ui/GroupeDeTags.svelte';

  import type { RésuméFinancement } from './financement';

  interface Props {
    financement: RésuméFinancement;
    baliseTitre?: 'h2' | 'h3';
  }

  let { financement, baliseTitre = 'h3' }: Props = $props();

  const tags = $derived(financement.entitésÉligibles.map((e) => ({ label: e })));
  const badgesFinancement: Badge[] = $derived(
    financement.typesDeFinancement.map((t) => ({ label: t, accent: 'yellow-tournesol' }))
  );
</script>

<Carte
  détailBas={financement.financeur}
  href={`/financements/${financement.id}`}
  niveauTitre={baliseTitre}
  titre={financement.nom}
>
  {#snippet badges()}
    <GroupeDeBadges badges={badgesFinancement} taille="sm" />
  {/snippet}
  {#snippet complément()}
    <GroupeDeTags {tags} taille="sm" balise="div" />
  {/snippet}
</Carte>
