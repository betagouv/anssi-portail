<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  import { chargeProfilComplet } from '$lib/profils/profil.store';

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
