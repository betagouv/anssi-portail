<script lang="ts">
  import GroupeDeBadges from '@ui/GroupeDeBadges.svelte';
  import GroupeDeTags from '@ui/GroupeDeTags.svelte';

  import { badgesExigence, type ExigenceNis2 } from '../exigence.type';
  import ContenuExigenceFormate from './ContenuExigenceFormate.svelte';

  interface Props {
    exigence: ExigenceNis2;
  }

  let { exigence }: Props = $props();

  const tags = $derived([
    ...(exigence.objectifSecurite ? [{ label: exigence.objectifSecurite }] : []),
    { label: exigence.thematique },
    { label: exigence.reference },
  ]);
  const badges = $derived(badgesExigence(exigence));
</script>

<GroupeDeBadges {badges} />
<GroupeDeTags {tags} taille="sm" balise="div" />
<ContenuExigenceFormate {exigence} />
