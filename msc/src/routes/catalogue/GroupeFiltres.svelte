<script lang="ts">
  import type { Snippet } from 'svelte';

  const { legende, children }: { legende?: string; children: Snippet } = $props();
</script>

<fieldset class:sous-groupe={!legende}>
  {#if legende}<legend>{legende}</legend>{/if}
  {@render children()}
</fieldset>

<style lang="scss">
  fieldset {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    margin: 0 0 32px;

    &.sous-groupe {
      box-sizing: border-box;
      padding: 0 0 0 16px;
      border: none;
      margin: 0;
    }

    :global(.compte) {
      margin-left: auto;
      color: var(--text-mention-grey);
      font-size: 0.75rem;
      line-height: 1rem;
    }
  }
</style>
