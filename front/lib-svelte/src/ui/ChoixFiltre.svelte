<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<div>
  {@render children()}
</div>

<style>
  div {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    cursor: pointer;
  }

  div :global(label) {
    gap: 0.5rem;
  }
</style>
