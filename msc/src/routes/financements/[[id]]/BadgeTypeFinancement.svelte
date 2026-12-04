<script lang="ts">
  import Badge from '$lib/ui/Badge.svelte';

  type Props = {
    type: string;
  };
  const { type }: Props = $props();
</script>

<Badge accent="yellow-tournesol" libellé={type} taille="sm" />
