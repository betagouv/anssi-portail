<script lang="ts">
  import type { Snippet } from 'svelte';

  type Mode = 'STANDARD' | 'LARGE';
  type Props = {
    mode?: Mode;
    children: Snippet;
  };
  const { mode = 'STANDARD', children }: Props = $props();
</script>

<div class={['dsfr-container', { 'dsfr-container--fluid': mode === 'LARGE' }]}>
  {@render children()}
</div>

<style lang="scss">
  .dsfr-container {
    padding-bottom: 72px;
  }

  .dsfr-container--fluid {
    padding: 24px 24px 144px;
  }
</style>
