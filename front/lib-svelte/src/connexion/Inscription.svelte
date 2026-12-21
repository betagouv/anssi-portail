<script lang="ts">
  import { Seo } from '@plateforme/seo';
  import Lien from '@ui/Lien.svelte';

  import PageAuthentification from './PageAuthentification.svelte';
</script>

<Seo donnéesStructurées={() => ({ type: 'WebPage' })} />

<PageAuthentification>
  <h1>
    Créez votre compte <span class="nowrap">MesServicesCyber</span>
  </h1>
  <p>
    Créez un compte pour rejoindre notre programme d'accompagnement gratuit et protéger votre organisation contre les
    risques cyber les plus courants.
  </p>
  {#snippet alternative(paramètres)}
    <p>Vous avez déjà un compte&#8239;?</p>
    <Lien href={'/connexion' + paramètres} libelle="Se connecter" />
  {/snippet}
</PageAuthentification>
