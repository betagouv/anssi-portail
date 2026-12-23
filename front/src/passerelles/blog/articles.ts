import axios from 'axios';

import { Article, type DonnéesArticle } from '@article/article.type';
import type { RésuméArticleAPI } from '@article/donneesArticle';

export type { RésuméArticleAPI } from '@article/donneesArticle';

export const récupèreRésumésDArticle = async () => {
  const { data } = await axios.get<RésuméArticleAPI[]>('/api/articles');
  return data;
};

export const récupèreArticle = async (slug: string): Promise<Article | undefined> => {
  const { data } = await axios.get<DonnéesArticle>(`/api/articles/${encodeURIComponent(slug)}`);

  return new Article(data);
};
