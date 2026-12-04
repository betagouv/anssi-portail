<script lang="ts">
  import { badgesExigence, type ExigenceCyFun23 } from '$msc/nis2/exigence.type';
  import ContenuExigenceFormate from '$msc/nis2/tableaux/ContenuExigenceFormate.svelte';
  import GroupeDeBadges from '$msc/ui/GroupeDeBadges.svelte';

  interface Props {
    exigence: ExigenceCyFun23;
  }

  let { exigence }: Props = $props();
</script>

<GroupeDeBadges badges={badgesExigence(exigence)} />
<dsfr-tag label={exigence.reference} size="sm"></dsfr-tag>
<ContenuExigenceFormate {exigence} />
