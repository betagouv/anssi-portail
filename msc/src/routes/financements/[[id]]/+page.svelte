<script lang="ts">
  import type { ComponentProps } from 'svelte';

  import Financements from '$lib/financements/Financements.svelte';

  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div id="financements">
  {#key data}
    <Financements
      financementInitial={'financementInitial' in data
        ? (data.financementInitial as ComponentProps<typeof Financements>['financementInitial'])
        : undefined}
      financementsInitiaux={'financementsInitiaux' in data
        ? (data.financementsInitiaux as ComponentProps<typeof Financements>['financementsInitiaux'])
        : undefined}
    />
  {/key}
</div>
