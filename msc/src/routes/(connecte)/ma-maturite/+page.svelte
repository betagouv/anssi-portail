<script lang="ts">
  import '$lib/test-maturite/typographie.css';

  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';

  import axios, { AxiosError } from '@anssi-portail/axios';

  import type { DernierResultatTest } from '$lib/test-maturite/ResultatsTest.type';
  import ResultatsTestMaturite from '$lib/test-maturite/ResultatsTestMaturite.svelte';
  import { verifieResultatTestARevendiquer } from '$lib/test-maturite/resultatTest';

  let dernierRésultatTest: DernierResultatTest | undefined = $state();

  onMount(async () => {
    // Un résultat local expiré doit laisser accès aux résultats déjà associés au compte.
    await verifieResultatTestARevendiquer().catch(() => undefined);
    try {
      const reponseHttp = await axios.get<DernierResultatTest>('/api/resultats-test/dernier');
      dernierRésultatTest = reponseHttp.data;
    } catch (e) {
      if (e instanceof AxiosError && e.status === 404) {
        await goto(resolve('/test-maturite'), { replace: true });
      } else {
        throw e;
      }
    }
  });
</script>

<div id="maturite-utilisateur" class="page-test-maturite">
  {#if dernierRésultatTest}
    <ResultatsTestMaturite
      animeTuiles={false}
      dateRealisation={new Date(dernierRésultatTest.dateRealisation)}
      idNiveau={dernierRésultatTest.idNiveau}
      defilementAutomatique={false}
    />
  {/if}
</div>
