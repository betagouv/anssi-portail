<script lang="ts">
  import { type ExigenceISO } from '$msc/nis2/exigence.type';
  import ContenuExigenceFormate from '$msc/nis2/tableaux/ContenuExigenceFormate.svelte';
  import Badge from '$msc/ui/Badge.svelte';

  interface Props {
    exigence: ExigenceISO;
  }

  let { exigence }: Props = $props();

  const accent = $derived(exigence.norme === 'ISO 27001' ? 'purple-glycine' : 'blue-cumulus');
</script>

<Badge libellé={`ISO ${exigence.reference}`} {accent} />
{#if exigence.chapitre}
  <p class="texte-detail-sm gras">{exigence.chapitre}</p>
{/if}
<ContenuExigenceFormate {exigence} />

<style lang="scss">
  .gras {
    font-weight: bold;
  }
</style>
