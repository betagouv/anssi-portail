<script lang="ts">
  import { chargeProfilComplet } from '$msc/stores/profil.store';
  import { onMount, type Snippet } from 'svelte';

  const {
    children,
    initialise,
    surProfilChargé,
  }: {
    children: Snippet;
    initialise?: () => void;
    surProfilChargé?: (signal: AbortSignal) => void;
  } = $props();
  let prêt = $state(false);
  onMount(() => {
    const contrôleur = new AbortController();
    initialise?.();
    void chargeProfilComplet().then(() => {
      if (contrôleur.signal.aborted) return;
      prêt = true;
      surProfilChargé?.(contrôleur.signal);
    });
    return () => {
      contrôleur.abort();
    };
  });
</script>

{#if prêt}{@render children()}{/if}
