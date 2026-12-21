<script lang="ts">
  import Lien from '@ui/Lien.svelte';

  import PageAuthentification from './PageAuthentification.svelte';
</script>

<PageAuthentification>
  <h1>
    Connectez-vous à <span class="nowrap">MesServicesCyber</span>
  </h1>
  <p>
    Connectez-vous pour rejoindre notre programme d'accompagnement gratuit et protéger votre organisation contre les
    risques cyber les plus courants.
  </p>
  {#snippet alternative(paramètres)}
    <p>Vous n’avez pas encore de compte&#8239;?</p>
    <Lien href={'/inscription' + paramètres} libelle="S’inscrire" />
  {/snippet}
</PageAuthentification>
