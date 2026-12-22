import axios from 'axios';

import { Article, type DonnéesArticle } from '@article/article.type';

export type RésuméArticleAPI = { id: string; slug: string; titre: string };

export const récupèreRésumésDArticle = async () => {
  const { data } = await axios.get<RésuméArticleAPI[]>('/api/articles');
  return data;
};

export const récupèreArticle = async (slug: string): Promise<Article | undefined> => {
  const { data } = await axios.get<DonnéesArticle>(`/api/articles/${slug}`);

  return new Article(data);
};
