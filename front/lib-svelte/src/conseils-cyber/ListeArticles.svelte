<script lang="ts">
  import { onMount, untrack } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import { récupèreRésumésDArticle, type RésuméArticleAPI } from '@passerelles/blog/articles';
  import { cheminDePage } from '@seo/cheminDePage';
  import { entréeDePage } from '@seo/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Heros from '@ui/Heros.svelte';

  type Props = {
    résumésPréchargés?: RésuméArticleAPI[];
  };

  const { résumésPréchargés }: Props = $props();
  const propriétésFilAriane: PropriétésFilAriane = { feuille: 'Conseils cyber' };

  let résumés: RésuméArticleAPI[] = $state(untrack(() => résumésPréchargés ?? []));

  onMount(async () => {
    résumés = await récupèreRésumésDArticle();
  });
  const cheminCanonique = cheminDePage();
</script>

<Seo
  {cheminCanonique}
  donnéesStructurées={({ url }) => {
    if (!résumésPréchargés) return;
    return {
      type: 'CollectionPage',
      filAriane: propriétésFilAriane,
      liste: résumésPréchargés.map((article) => entréeDePage(url, article.titre, '/conseils-cyber/' + article.slug)),
    };
  }}
/>

<Heros
  description="Tous nos conseils pour renforcer la cyber&shy;sécurité de votre organisation."
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
  titre="Conseils cyber"
/>
<div class="dsfr-container">
  <div class="grille">
    {#each résumés as résumé (résumé.slug)}
      <dsfr-card
        actionMarkup="a"
        enlarge="true"
        href={`/conseils-cyber/${résumé.slug}`}
        markup="h2"
        title={résumé.titre}
        size="sm"
      >
        <div slot="seo">
          <h2>
            <a href={`/conseils-cyber/${résumé.slug}`}>{résumé.titre}</a>
          </h2>
        </div>
      </dsfr-card>
    {/each}
  </div>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  .grille {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    padding-top: 4rem;
    padding-bottom: 4.5rem;

    @include a-partir-de(md) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include a-partir-de(lg) {
      grid-template-columns: repeat(3, 1fr);
    }

    @include a-partir-de(xl) {
      grid-template-columns: repeat(4, 1fr);
    }

    dsfr-card {
      min-height: initial;
    }
  }
</style>
