<script lang="ts">
  import { page } from '$app/state';

  import Badge from '$lib/ui/Badge.svelte';

  const { taille = 'sm' }: { taille?: 'sm' | 'md' } = $props();
</script>

<Badge
  libellé={`+${page.data.organisationsAccompagnées ?? 0} organisations accompagnées 🚀`}
  accent="green-bourgeon"
  {taille}
/>
