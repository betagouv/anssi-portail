<script lang="ts">
  import { DonneesStructurees } from '@plateforme/donneesStructurees';
  import { référence } from '@seo/donneesStructurees';
  import Bouton from '@ui/Bouton.svelte';
  import EnteteAutonome from '@ui/EnteteAutonome.svelte';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import HerosRiche from '@ui/HerosRiche.svelte';
  import Lien from '@ui/Lien.svelte';

  import IllustrationHerosVraiFaux from './IllustrationHerosVraiFaux.svelte';

  const { mode, suivant, urlBase = '' }: { mode?: 'autonome'; suivant?: () => void; urlBase?: string } = $props();

  const propriétésFilAriane: PropriétésFilAriane | undefined = $derived(
    mode === 'autonome'
      ? undefined
      : {
          feuille: 'Cyber&shy;attaques&nbsp;: saurez-vous démêler le vrai du faux ?',
          parents: [{ nom: 'Faire le test !', lien: '/faire-le-test' }],
        }
  );
</script>

<DonneesStructurees
  définit={({ url }) => ({
    type: 'WebPage',
    filAriane: propriétésFilAriane,
    entitéPrincipale: {
      '@type': 'Quiz',
      name: 'Cyberattaques : saurez-vous démêler le vrai du faux ?',
      inLanguage: 'fr',
      publisher: référence(url, 'organization', '/'),
    },
  })}
/>

{#snippet herosRiche()}
  <HerosRiche
    {propriétésFilAriane}
    description="Connaître la réalité des cyber&shy;menaces est un premier pas vers leur prise en compte au sein de chaque organisation. Grâce à ce quizz sur les cyber&shy;attaques, testez vos connaissances pour mieux vous préparer&#8239;!"
    variante="cafe-creme"
    class="avec-image-fond"
    badges={[{ label: '⏱️ 3 minutes', accent: 'green-bourgeon' }]}
    tailleBadges="md"
    {urlBase}
  >
    {#snippet titreHtml()}
      Cyber&shy;attaques&nbsp;: saurez-vous démêler le vrai du faux&#8239;?
    {/snippet}
    {#snippet illustration()}
      <figure class="illustration">
        <IllustrationHerosVraiFaux {urlBase} />
      </figure>
    {/snippet}

    {#snippet actions()}
      {#if mode === 'autonome'}
        <Bouton libelle="Démarrer le quiz" taille="lg" surClic={suivant}></Bouton>
      {:else}
        <Lien apparence="bouton" libelle="Démarrer le quiz" taille="lg" href="/vrai-faux/quiz" />
      {/if}
    {/snippet}
  </HerosRiche>
{/snippet}

{#if mode === 'autonome'}
  <div class="entete">
    <dsfr-container>
      <EnteteAutonome {urlBase} />
    </dsfr-container>
    {@render herosRiche()}
  </div>
{:else}
  {@render herosRiche()}
{/if}

<style lang="scss">
  .illustration {
    margin: 0 auto;
    width: 100%;
  }

  .entete {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    background-color: var(--brown-cafe-creme-975-75);
  }
</style>
