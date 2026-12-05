<script lang="ts">
  import IllustrationAnimee from '$lib/ui/IllustrationAnimee.svelte';

  import HerosCollectivites from './HerosCollectivites.svelte';

  const scènes = [HerosCollectivites];
</script>

<IllustrationAnimee
  {scènes}
  étiquette="Des agents d'une collectivité en réunion de travail. Protection des données&nbsp;: accompagner les services vers la conformité."
/>
