<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    légende: string;
    imbriqué?: boolean;
    espacé?: boolean;
    children: Snippet;
  }

  let { légende, imbriqué = false, espacé = true, children }: Props = $props();
</script>

<fieldset class={{ imbrique: imbriqué, espace: espacé }}>
  <legend class={{ 'sr-only': imbriqué }}>{légende}</legend>
  {@render children()}
</fieldset>

<style>
  fieldset {
    display: flex;
    flex-direction: column;
    min-width: 0;
    margin: 0;
    padding: 0 0 2rem;
    border: 0;
    border-bottom: 1px solid var(--border-default-grey);
  }

  .espace {
    gap: 16px;
    margin-bottom: 32px;
  }

  .imbrique {
    box-sizing: border-box;
    padding: 0 0 0 16px;
    border: none;
    margin: 0;
  }

  legend {
    text-transform: uppercase;
    font-weight: bold;
    font-size: 0.875rem;
    line-height: 1.25rem;
    margin-bottom: 1rem;
    padding: 0;
  }
</style>
