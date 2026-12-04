<script lang="ts">
  import '$lib/test-maturite/typographie.css';

  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import type { DernierResultatTest } from '$msc/test-maturite/ResultatsTest.type';
  import ResultatsTestMaturite from '$msc/test-maturite/ResultatsTestMaturite.svelte';
  import { verifieResultatTestARevendiquer } from '$msc/test-maturite/resultatTest';
  import { onMount } from 'svelte';

  import axios, { AxiosError } from '@anssi-portail/axios';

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
