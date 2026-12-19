<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    légende: string;
    imbriqué?: boolean;
    children: Snippet;
  }

  let { légende, imbriqué = false, children }: Props = $props();
</script>

<fieldset class:imbrique={imbriqué}>
  <legend class:sr-only={imbriqué}>{légende}</legend>
  {@render children()}
</fieldset>

<style>
  fieldset {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    margin: 0 0 32px;
  }

  fieldset.imbrique {
    box-sizing: border-box;
    padding: 0 0 0 16px;
    border: none;
    margin: 0;
  }
</style>
