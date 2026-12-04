<script lang="ts">
  import { DsfrCard, DsfrTag } from '@lab-anssi/ui-kit';

  import type { Badge } from '$lib/ui/badge.type';
  import GroupeDeBadges from '$lib/ui/GroupeDeBadges.svelte';

  import type { RésuméFinancement } from './financement';

  interface Props {
    financement: RésuméFinancement;
    baliseTitre?: 'h2' | 'h3';
  }

  let { financement, baliseTitre = 'h3' }: Props = $props();

  const badges: Badge[] = $derived(
    financement.typesDeFinancement.map((t) => ({ label: t, accent: 'yellow-tournesol' }))
  );
</script>

<DsfrCard
  detailEnd={financement.financeur}
  enlarge
  hasDetailEnd
  href={`/financements/${financement.id}`}
  markup={baliseTitre}
  title={financement.nom}
  hasHeaderBadge
  hasBadge
>
  <div slot="badgesgroup">
    <GroupeDeBadges {badges} taille="sm" />
  </div>
  <div slot="contentend" class="tags">
    {#each financement.entitésÉligibles as tag (tag)}<DsfrTag label={tag} size="sm" />{/each}
  </div>
</DsfrCard>

<style>
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
