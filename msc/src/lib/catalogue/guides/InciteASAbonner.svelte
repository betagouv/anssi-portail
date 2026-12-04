<script lang="ts">
  import { page } from '$app/state';
  import { onMount } from 'svelte';

  import Lien from '$lib/ui/Lien.svelte';

  let fragment = $state('');
  const actualiseFragment = () => {
    fragment = window.location.hash;
  };
  onMount(actualiseFragment);
  const cibleAbonnementInfolettre = $derived(
    '/abonnement-infolettre?adresseRetour=' + encodeURIComponent(page.url.pathname + page.url.search + fragment)
  );
</script>

<svelte:window onhashchange={actualiseFragment} />

<p class="note-information">
  <strong>Newsletter MesServicesCyber.</strong>
  Restez informé des nouveaux guides de l’ANSSI et autres actualités MesServicesCyber.
  <Lien href={cibleAbonnementInfolettre} libelle="S’abonner" />
</p>

<style lang="scss">
  .note-information {
    color: var(--gris-aide-saisie);
    font-size: 1rem;
    line-height: 1.5rem;
    margin-bottom: 1.5rem;
  }
</style>
