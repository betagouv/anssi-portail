<script lang="ts">
  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { référence } from '@seo/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import Lien from '@ui/Lien.svelte';

  import IllustrationHerosReflexeCyber from './IllustrationHerosReflexeCyber.svelte';

  const propriétésFilAriane: PropriétésFilAriane = {
    feuille: 'Réflexe cyber&nbsp;: comment réagirez-vous en cas de cyberattaque&nbsp;?',
    parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
  };
</script>

<DonneesStructurees
  définit={({ url }) => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: {
      '@type': 'Quiz',
      name: 'Réflexe cyber : comment réagirez-vous en cas de cyberattaque ?',
      inLanguage: 'fr',
      publisher: référence(url, 'organization', '/'),
    },
  })}
/>

<HerosRiche
  {propriétésFilAriane}
  description="Un rançongiciel frappe votre organisation. Vivez six événements clés et choisissez, à chaque étape, le réflexe qui permettra de contenir la crise et de préparer la reprise d'activité. Une première simulation de crise cyber, en ligne, pour vous sensibiliser et sensibiliser vos équipes."
  variante="cafe-creme"
  class="avec-image-fond"
  badges={[{ label: '⏱️ 8 minutes', accent: 'green-bourgeon' }]}
  tailleBadges="md"
>
  {#snippet titreHtml()}
    Comment réagirez-vous en cas de cyber&shy;attaque&#8239;?
  {/snippet}
  {#snippet illustration()}
    <figure class="illustration">
      <IllustrationHerosReflexeCyber />
    </figure>
  {/snippet}

  {#snippet actions()}
    <Lien apparence="bouton" libelle="Lancer la simulation" taille="lg" href="/reflexes-cyber-en-ligne/parcours" />
  {/snippet}
</HerosRiche>

<style lang="scss">
  .illustration {
    margin: 0 auto;
    width: 100%;
  }
</style>
