<script lang="ts">
  import AccesCompte from '$lib/authentification/AccesCompte.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<AccesCompte inscription parcours={data.parcours} />
