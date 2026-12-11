<script lang="ts">
  import { utiliseProfil } from '$lib/profils/profil.store.js';
  import Lien from '$lib/ui/Lien.svelte';

  const profil = utiliseProfil();
</script>

{#if $profil}
  <dsfr-container class="refaire-test">
    <p>
      Vous avez mené un plan d'action cyber et souhaitez mesurer vos progrès&#8239;?
      <Lien href="/test-maturite" libelle="Refaire le test" />
    </p>
  </dsfr-container>
{/if}

<style lang="scss">
  .refaire-test {
    padding: 48px 0 0;
  }
</style>
