<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    children?: Snippet;
    /** Page numérotée avec son pied de page ; sans numéro, c'est un gabarit servant aux mesures. */
    numéro?: number;
    total?: number;
    étendue?: boolean;
    /** Le contenu prend la hauteur qu'il demande, sans limite de page : sert à mesurer chaque bloc. */
    hauteurLibre?: boolean;
    élément?: HTMLElement;
    élémentContenu?: HTMLElement;
  };

  let {
    children,
    numéro,
    total,
    étendue = false,
    hauteurLibre = false,
    élément = $bindable(),
    élémentContenu = $bindable(),
  }: Props = $props();
</script>

<section
  class={['page', { etendue: étendue }]}
  aria-label={numéro ? `Page ${numéro} sur ${total}` : undefined}
  bind:this={élément}
>
  <div class={['contenu', { libre: hauteurLibre }]} bind:this={élémentContenu}>
    {@render children?.()}
  </div>
  {#if numéro}
    <div class="pied-de-page">
      Page {numéro} / {total}{étendue ? ' · Bloc long\u00a0: page étendue' : ''}
    </div>
  {/if}
</section>

<style lang="scss">
  .page {
    background: var(--background-default-grey);
    box-shadow: 0 0.125rem 0.75rem var(--border-default-grey);
    box-sizing: border-box;
    color: var(--text-default-grey);
    font:
      1rem/1.3 Arial,
      sans-serif;
    height: 70.1875rem;
    margin: 0 0 1.5rem;
    padding: 5.9375rem 5.3125rem;
    position: relative;
    width: 49.625rem;

    &:last-child {
      margin-bottom: 0;
    }

    &.etendue {
      height: auto;
      min-height: 70.1875rem;
    }
  }

  .contenu {
    display: flow-root;
    height: 58.3125rem;

    &.libre {
      height: auto;
    }
  }

  .etendue .contenu {
    height: auto;
  }

  .pied-de-page {
    border-top: 0.0625rem solid var(--border-default-grey);
    bottom: 2.5rem;
    color: var(--text-mention-grey);
    font:
      0.6667rem/1.3 Arial,
      sans-serif;
    left: 5.3125rem;
    padding-top: 0.5rem;
    position: absolute;
    right: 5.3125rem;
    text-align: right;
  }
</style>
