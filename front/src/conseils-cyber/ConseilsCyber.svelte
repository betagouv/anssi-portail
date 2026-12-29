<script lang="ts">
  import Article from '@article/Article.svelte';
  import type { DonnéesArticle } from '@article/article.type';
  import type { RésuméArticleAPI } from '@passerelles/blog/articles';

  import ListeArticles from './ListeArticles.svelte';

  type Props = {
    slug?: string;
    articlePréchargé?: DonnéesArticle;
    résumésPréchargés?: RésuméArticleAPI[];
  };

  const { slug, articlePréchargé, résumésPréchargés }: Props = $props();
</script>

{#if slug}
  <Article {slug} {articlePréchargé} />
{:else}
  <ListeArticles {résumésPréchargés} />
{/if}
