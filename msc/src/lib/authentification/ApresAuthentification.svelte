<script lang="ts">
  import ClientConnecté from '$lib/ClientConnecte.svelte';
  import Redirection from '$lib/navigation/ApresAuthentification.svelte';
</script>

<div id="apres-authentification">
  <ClientConnecté><Redirection /></ClientConnecté>
</div>
<section><div class="espace"></div></section>

<style>
  .espace {
    height: 700px;
  }
</style>
