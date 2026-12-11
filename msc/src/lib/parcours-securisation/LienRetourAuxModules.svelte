<script lang="ts">
  import { utiliseProfil } from '$lib/profils/profil.store';
  import Lien from '$lib/ui/Lien.svelte';

  const profil = utiliseProfil();
</script>

{#if $profil?.parcoursSecurisation.parcoursActuel === 'complet'}
  <Lien href="/parcours-complet" libelle="Revenir aux modules" icone="arrow-go-back-line"></Lien>
{/if}
