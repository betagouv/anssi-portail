<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    titre: string;
    children: Snippet;
  };

  const { titre, children }: Props = $props();
</script>

<section class="carte-formulaire">
  <h2>{titre}</h2>
  <div class="champs">
    {@render children()}
  </div>
</section>

<style lang="scss">
  .carte-formulaire {
    border: 1px solid var(--border-default-grey);
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  h2 {
    margin: 0;
    font-size: 1.375rem;
    line-height: 1.75rem;
    color: var(--text-title-grey);
  }

  .champs {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;

    > :global(*) {
      align-self: stretch;
    }

    > :global(.alignement-debut) {
      align-self: flex-start;
    }
  }
</style>
