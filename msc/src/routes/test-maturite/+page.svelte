<script lang="ts">
  import '$lib/mini-tests/maturite-cyber/typographie.css';

  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import Page from '$lib/mini-tests/maturite-cyber/TestMaturite.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div id="test-maturite" class="page-test-maturite">
  {#key data.session?.code}
    <Page
      sessionInitiale={data.session}
      nombreOrganisations={data.nombreOrganisations ?? 0}
      navigue={(destination) =>
        goto(resolve(destination), {
          replace: destination === 'session-groupe',
          refreshAll: destination === 'ma-maturite',
        })}
    />
  {/key}
</div>
