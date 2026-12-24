<script lang="ts">
  import GroupeDeBadges from '@ui/GroupeDeBadges.svelte';
  import Tag from '@ui/Tag.svelte';

  import { badgesExigence, type ExigenceCyFun23 } from '../exigence.type';
  import ContenuExigenceFormate from './ContenuExigenceFormate.svelte';

  interface Props {
    exigence: ExigenceCyFun23;
  }

  let { exigence }: Props = $props();
</script>

<GroupeDeBadges badges={badgesExigence(exigence)} />
<Tag libellé={exigence.reference} taille="sm" />
<ContenuExigenceFormate {exigence} />
