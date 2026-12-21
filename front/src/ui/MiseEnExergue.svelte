<script lang="ts">
  import DsfrHighlight from '@lab-anssi/ui-kit/dsfr/DsfrHighlight.svelte';
  import type { Snippet } from 'svelte';

  type Props = {
    texte?: string;
    taille?: 'sm' | 'md' | 'lg';
    titre?: Snippet;
    children?: Snippet;
  };

  const { texte, taille, titre, children }: Props = $props();
</script>

{#if children}
  <DsfrHighlight size={taille}>
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="title">{@render titre?.()}</svelte:fragment>
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="text">{@render children()}</svelte:fragment>
  </DsfrHighlight>
{:else}
  <DsfrHighlight text={texte} size={taille}>
    <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
    <svelte:fragment slot="title">{@render titre?.()}</svelte:fragment>
  </DsfrHighlight>
{/if}
