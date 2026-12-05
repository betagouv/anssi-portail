<script lang="ts">
  import type { Snippet } from 'svelte';

  const { children }: { children: Snippet } = $props();
</script>

<dsfr-container class="contenu-page-statique">
  <div class="contenu-section">{@render children()}</div>
</dsfr-container>

<style lang="scss">
  @use 'responsive' as *;

  .contenu-page-statique {
    padding: 24px 0;

    .contenu-section {
      @include a-partir-de(lg) {
        --largeur-max-contenu: 996px;
      }

      :global(p:first-of-type) {
        margin-top: 0;
      }

      :global(a) {
        display: inline-flex;
        color: #000091;
        border: none;
        text-decoration: underline;
        -webkit-text-decoration: underline;
        text-underline-offset: 4px;
        text-decoration-thickness: 1px;
        word-break: normal;
        overflow-wrap: anywhere;
      }

      :global(a:hover) {
        text-decoration-thickness: 2px;
      }

      :global(a[target='_blank'])::after {
        display: none;
      }

      :global(h2) {
        font-size: 1.75rem;
        line-height: 2.25rem;
        margin: 32px 0 16px;
      }

      :global(h2:first-of-type) {
        margin-top: 0;
      }

      :global(h3) {
        font-size: 1.125rem;
        line-height: 1.5rem;
        margin: 0 0 8px;
      }
    }
  }
</style>
