import { contenus } from '#server/application/contenus/contenus';
import { ConstructeurDArticleAvecToutesLesMétadonnées } from '#tests/support/constructeurs/constructeurDeResumeDArticle';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { EntrepôtArticleMémoire } from '#tests/support/persistance/entrepotArticleMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

describe('Le contenu d’un article', () => {
  let service: ReturnType<typeof contenus>;
  let entrepôtArticle: EntrepôtArticleMémoire;

  beforeEach(async () => {
    entrepôtArticle = new EntrepôtArticleMémoire();
    service = contenus({ ...configurationDeTestDuServeur, entrepôtArticle });
  });

  it('renvoie le contenu et les métadonnées de l’article', async () => {
    const article1 = new ConstructeurDArticleAvecToutesLesMétadonnées()
      .avecLeContenu("<div>Contenu HTML de l'article 1</div>")
      .avecLaDescription("Description de l'article 1")
      .avecLeSlug('article-un')
      .avecLeTitre('Article 1')
      .construis();
    await entrepôtArticle.ajoute(article1);

    const page = await service.article('article-un');
    expect(page?.articlePréchargé.contenu).toBe("<div>Contenu HTML de l'article 1</div>");
    expect(page?.articlePréchargé.description).toBe("Description de l'article 1");
    expect(page?.articlePréchargé.titre).toBe('Article 1');
  });

  it('ignore le slug si aucun article ne correspond au slug fourni', async () => {
    const page = await service.article('article-un');

    expect(page).toBeUndefined();
  });
});
