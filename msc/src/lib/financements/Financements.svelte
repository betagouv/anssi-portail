<script lang="ts">
  import { estServeur } from '@plateforme/environnement';

  import DetailsFinancement from '../../routes/financements/[[id]]/DetailsFinancement.svelte';
  import ListeDesFinancements from '../../routes/financements/[[id]]/ListeDesFinancements.svelte';
  import type { Financement } from './financement';

  type Props = {
    financementInitial?: Financement;
    financementsInitiaux?: Financement[];
  };

  const { financementInitial, financementsInitiaux }: Props = $props();

  const idFinancement = estServeur ? undefined : Number(new URL(window.location.href).pathname.split('/').pop());
</script>

{#if idFinancement || financementInitial}
  <DetailsFinancement {financementInitial} {idFinancement} />
{:else}
  <ListeDesFinancements {financementsInitiaux} />
{/if}
