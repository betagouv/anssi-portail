import { contenus } from '#server/application/contenus/contenus';
import { ConstructeurDArticleAvecToutesLesMétadonnées } from '#tests/support/constructeurs/constructeurDeResumeDArticle';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { EntrepôtArticleMémoire } from '#tests/support/persistance/entrepotArticleMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

describe('Les articles de blog', () => {
  let service: ReturnType<typeof contenus>;
  let entrepôtArticle: EntrepôtArticleMémoire;

  beforeEach(async () => {
    entrepôtArticle = new EntrepôtArticleMémoire();
    service = contenus({ ...configurationDeTestDuServeur, entrepôtArticle });
  });

  it('renvoie la liste des articles du blog', async () => {
    const article1 = new ConstructeurDArticleAvecToutesLesMétadonnées()
      .avecLeSlug('article-un')
      .avecLeTitre('Article 1')
      .construis();
    const article2 = new ConstructeurDArticleAvecToutesLesMétadonnées()
      .avecLeSlug('article-deux')
      .avecLeTitre('Article 2')
      .construis();
    await entrepôtArticle.ajoute(article1);
    await entrepôtArticle.ajoute(article2);

    const articles = await service.articles();

    expect(articles).toHaveLength(2);
    expect(articles[0].slug).toBe('article-un');
    expect(articles[0].titre).toBe('Article 1');
    expect(articles[1].slug).toBe('article-deux');
    expect(articles[1].titre).toBe('Article 2');
  });
});
