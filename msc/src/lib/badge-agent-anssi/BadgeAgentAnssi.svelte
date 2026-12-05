<script lang="ts">
  import { utiliseProfil } from '$lib/profils/profil.store';

  const profilStore = utiliseProfil();
</script>

{#if $profilStore?.estAgentAnssi}
  <dsfr-badge type="accent" accent="blue-ecume" size="sm">Agent ANSSI</dsfr-badge>
{/if}
