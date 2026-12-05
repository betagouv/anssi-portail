<script lang="ts">
  import Fiche from '$lib/fiches/Fiche.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<Fiche id={data.id} slug={data.slug} fiche={data.fiche} estFavori={data.estFavori} />
