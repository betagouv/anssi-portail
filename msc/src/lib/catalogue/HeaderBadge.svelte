<script lang="ts">
  import type { CouleurDeBadge } from '$lib/ui/badge.type';

  import Badge from '../ui/Badge.svelte';
  import { Typologie, type ItemCyber } from './Catalogue.types';
  import type { Guide } from './Guide.types';
  import BadgesDeCollections from './guides/BadgesDeCollections.svelte';

  const { item }: { item: ItemCyber | Guide } = $props();

  const libelléBadge = {
    [Typologie.SERVICE]: 'Service',
    [Typologie.OUTIL]: 'Outil',
    [Typologie.CONTENU]: 'Contenu',
  } as const satisfies Record<Typologie, string>;

  const couleurParLibellé = {
    [Typologie.SERVICE]: 'yellow-tournesol',
    [Typologie.OUTIL]: 'pink-tuile',
    [Typologie.CONTENU]: 'blue-ecume',
  } as const satisfies Record<Typologie, CouleurDeBadge>;
</script>

{#if item.type === 'Guide'}
  <BadgesDeCollections guide={item} />
{:else}
  <Badge libellé={libelléBadge[item.typologie]} accent={couleurParLibellé[item.typologie]} taille="sm" />
{/if}
