<script lang="ts">
  import type { NiveauMaturite } from '$lib/niveaux-maturite/NiveauxMaturite.type';
  import Separateur from '$lib/ui/Separateur.svelte';

  import EncartDeRecommandationMaturiteFaible from './EncartDeRecommandationMaturiteFaible.svelte';
  import EncartDeRecommandationMaturiteForte from './EncartDeRecommandationMaturiteForte.svelte';

  interface Props {
    niveau: NiveauMaturite;
    urlBase?: string;
  }

  let { niveau, urlBase = '' }: Props = $props();

  const niveauFaible = $derived(
    niveau.id === 'insuffisant' || niveau.id === 'emergent' || niveau.id === 'intermediaire'
  );
</script>

<Separateur />
{#if niveauFaible}
  <EncartDeRecommandationMaturiteFaible {urlBase} />
{:else}
  <EncartDeRecommandationMaturiteForte />
{/if}
