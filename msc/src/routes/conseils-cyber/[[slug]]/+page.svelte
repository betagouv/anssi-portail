<script lang="ts">
  import ComposantArticle from '$msc/article/Article.svelte';
  import { Article } from '$msc/article/article.type';

  import type { PageProps } from './$types';
  import ListeArticles from './ListeArticles.svelte';

  const { data, params }: PageProps = $props();
</script>

<div id="conseils-cyber">
  {#if data.articlePréchargé}
    {#key params.slug}
      <ComposantArticle
        article={new Article(data.articlePréchargé)}
        slugArticle={params.slug}
        masqueTableDesMatières
        parentFilAriane={{ nom: 'Conseils cyber', lien: '/conseils-cyber' }}
      />
    {/key}
  {:else}
    <ListeArticles résumés={data.résumés} />
  {/if}
</div>
