<script lang="ts">
  import ComposantArticle from '@article/Article.svelte';
  import { Article } from '@article/article.type';

  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
  const article = $derived(new Article({ ...data.kit, dateDeMiseÀJour: undefined, dateDePublication: undefined }));
</script>

<ComposantArticle articlePréchargé={article} />
