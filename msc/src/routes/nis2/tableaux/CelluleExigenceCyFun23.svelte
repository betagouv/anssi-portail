<script lang="ts">
  import { badgesExigence, type ExigenceCyFun23 } from '$lib/nis2/exigence.type';
  import ContenuExigenceFormate from '$lib/nis2/tableaux/ContenuExigenceFormate.svelte';
  import GroupeDeBadges from '$lib/ui/GroupeDeBadges.svelte';

  interface Props {
    exigence: ExigenceCyFun23;
  }

  let { exigence }: Props = $props();
</script>

<GroupeDeBadges badges={badgesExigence(exigence)} />
<dsfr-tag label={exigence.reference} size="sm"></dsfr-tag>
<ContenuExigenceFormate {exigence} />
