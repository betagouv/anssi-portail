<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    titre: string;
    children: Snippet;
  };

  const { titre, children }: Props = $props();
</script>

<div class="carte-contact">
  <h3 class="texte-article-lg">{titre}</h3>
  <div class="informations">
    {@render children()}
  </div>
</div>

<style lang="scss">
  .carte-contact {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    border: 1px solid var(--border-default-grey);
    box-sizing: border-box;

    h3 {
      margin-bottom: 0;
      font-weight: bold;
      color: inherit;
    }

    .informations {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
  }
</style>
