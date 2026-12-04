<script lang="ts">
  import '$lib/test-maturite/typographie.css';

  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  import Page from '$lib/test-maturite/TestMaturite.svelte';
</script>

<div id="test-maturite" class="page-test-maturite">
  <Page
    navigue={(destination) =>
      goto(resolve(destination), {
        replace: destination === 'session-groupe',
        refreshAll: destination === 'ma-maturite',
      })}
  />
</div>
