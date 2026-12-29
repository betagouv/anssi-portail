<script lang="ts">
  import type { Snippet } from 'svelte';

  import Icone from '@ui/Icone.svelte';

  interface Props {
    titre: string;
    description: string;
    donnéesNationales?: boolean;
    children: Snippet;
  }

  let { titre, description, donnéesNationales = false, children }: Props = $props();
</script>

<h3>{titre}</h3>
<p class="description">{description}</p>
{#if donnéesNationales}
  <p class="mention">
    <Icone nom="info-line" taille="sm" />
    Données nationales&nbsp;: les filtres ne s’appliquent pas à cette section.
  </p>
{/if}
{@render children()}

<style lang="scss">
  h3 {
    color: var(--text-title-grey);
    font-size: 1.25rem;
    line-height: 1.75rem;
    font-weight: bold;
    margin: 1.5rem 0 0.25rem;
  }

  .description {
    color: var(--text-mention-grey);
    font-size: 0.875rem;
    line-height: 1.5rem;
    margin: 0;
  }

  .mention {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-mention-grey);
    font-size: 0.75rem;
    line-height: 1.25rem;
    margin: 0.25rem 0 0;
  }
</style>
