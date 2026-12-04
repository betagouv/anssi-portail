<script lang="ts">
  import IllustrationAnimee from '$lib/ui/IllustrationAnimee.svelte';

  import SectionTuto from './SectionTuto.svelte';

  const scènes = [SectionTuto];
</script>

<IllustrationAnimee {scènes} étiquette="Un tutoriel pas à pas pour activer la vérification en deux étapes." />
