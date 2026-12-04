<script lang="ts">
  import ComposantArticle from '$msc/article/Article.svelte';
  import { Article } from '$msc/article/article.type';

  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
  const article = $derived(new Article(data.kit));
</script>

<ComposantArticle {article} />
