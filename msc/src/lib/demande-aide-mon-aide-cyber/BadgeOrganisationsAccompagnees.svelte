<script lang="ts">
  import { onMount } from 'svelte';

  import { récupèreStatistiquesMSC, type Statistiques } from '$lib/passerelles/statistiquesMSC';
  import Badge from '$lib/ui/Badge.svelte';

  const { taille = 'sm' }: { taille?: 'sm' | 'md' } = $props();

  let statistiques: Statistiques | undefined = $state();

  onMount(async () => {
    statistiques = await récupèreStatistiquesMSC();
  });
</script>

<Badge
  libellé={`+${statistiques?.démarchesDeSécurisationArrondies ?? 0} organisations accompagnées 🚀`}
  accent="green-bourgeon"
  {taille}
/>
