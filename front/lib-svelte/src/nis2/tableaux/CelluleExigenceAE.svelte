<script lang="ts">
  import Tag from '@ui/Tag.svelte';

  import { type ExigenceAE } from '../exigence.type';
  import ContenuExigenceFormate from './ContenuExigenceFormate.svelte';

  interface Props {
    exigence: ExigenceAE;
  }

  let { exigence }: Props = $props();
</script>

<Tag libellé={exigence.reference} taille="sm" />
<ContenuExigenceFormate {exigence} />
