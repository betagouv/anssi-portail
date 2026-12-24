<script lang="ts">
  import DsfrTooltip from '@lab-anssi/ui-kit/dsfr/DsfrTooltip.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    id: string;
    contenu: string;
    children: Snippet;
  };

  const { id, contenu, children }: Props = $props();
</script>

<DsfrTooltip {id} content={contenu} type="hover">
  {@render children()}
</DsfrTooltip>
