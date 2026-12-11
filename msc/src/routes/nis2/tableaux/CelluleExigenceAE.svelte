<script lang="ts">
  import { type ExigenceAE } from '$lib/nis2/exigence.type';
  import ContenuExigenceFormate from '$lib/nis2/tableaux/ContenuExigenceFormate.svelte';

  interface Props {
    exigence: ExigenceAE;
  }

  let { exigence }: Props = $props();
</script>

<dsfr-tag label={exigence.reference} size="sm"></dsfr-tag>
<ContenuExigenceFormate {exigence} />
