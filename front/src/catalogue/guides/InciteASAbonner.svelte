<script lang="ts">
  import { onMount } from 'svelte';

  import Lien from '@ui/Lien.svelte';

  let cibleAbonnementInfolettre = $state('');

  const changeLAdresseDeRetour = () => {
    const url = new URL(window.location.href);
    const adresseRetour = encodeURIComponent(url.pathname + url.search + url.hash);
    cibleAbonnementInfolettre = `/abonnement-infolettre?adresseRetour=${adresseRetour}`;
  };

  onMount(() => {
    changeLAdresseDeRetour();
    window.addEventListener('hashchange', changeLAdresseDeRetour);
    return () => window.removeEventListener('hashchange', changeLAdresseDeRetour);
  });
</script>

<p class="texte-standard-md">
  <strong>Newsletter MesServicesCyber.</strong>
  Restez informé des nouveaux guides de l’ANSSI et autres actualités MesServicesCyber.
  <Lien href={cibleAbonnementInfolettre} libelle="S’abonner" />
</p>
