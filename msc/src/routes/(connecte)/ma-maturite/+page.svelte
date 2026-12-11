<script lang="ts">
  import '$lib/mini-tests/maturite-cyber/typographie.css';

  import { goto, invalidate } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { onMount } from 'svelte';

  import ResultatsTestMaturite from '$lib/mini-tests/maturite-cyber/ResultatsTestMaturite.svelte';
  import { verifieResultatTestARevendiquer } from '$lib/mini-tests/maturite-cyber/resultatTest';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  onMount(async () => {
    // Un résultat local expiré doit laisser accès aux résultats déjà associés au compte.
    await verifieResultatTestARevendiquer(() => invalidate('msc:resultats-maturite')).catch(() => undefined);
    if (!data.dernierRésultat && page.route.id === '/(connecte)/ma-maturite') {
      await goto(resolve('/test-maturite'), { replace: true });
    }
  });
</script>

<div id="maturite-utilisateur" class="page-test-maturite">
  {#if data.dernierRésultat}
    <ResultatsTestMaturite
      animeTuiles={false}
      dateRealisation={data.dernierRésultat.dateRealisation}
      idNiveau={data.dernierRésultat.idNiveau}
      infosOrganisation={data.dernierRésultat.organisation}
      defilementAutomatique={false}
    />
  {/if}
</div>
