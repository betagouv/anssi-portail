import { Article } from '@metier/blog/article.js';
import { EntrepôtArticle } from '@metier/blog/entrepotArticle.js';
import { collectionsGuidesDisponibles } from '@metier/collectionsGuides.js';
import { EntrepotFinancement } from '@metier/entrepotFinancement.js';
import { EntrepotGuide } from '@metier/entrepotGuide.js';
import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';
import type { ItemCyber } from '@metier/items-cyber/itemCyber.js';
import { CodeRégion, estCodeRegion } from '@metier/referentielRegions.js';
import { regroupeGuidesEtTraductions, traductionDuGuide } from '@metier/traductionsGuides.js';

export class PageIntrouvable extends Error {}

export class RésolveurDePage {
  constructor(
    private readonly entrepotGuide: EntrepotGuide,
    private readonly entrepôtFinancement: EntrepotFinancement,
    private readonly entrepôtArticle: EntrepôtArticle,
    private readonly entrepôtItemsCyber: EntrepôtItemsCyber
  ) {}

  async guide(routeDemandée: string) {
    const idGuide = routeDemandée.match(/^\/guides\/([^/]+)$/)?.[1];
    if (!idGuide) {
      return;
    }
    const guides = await this.entrepotGuide.tous();
    const guide = guides.find((g) => g.id === idGuide);
    if (!guide) throw new PageIntrouvable(routeDemandée);
    return {
      guide,
      traduction: traductionDuGuide(guide, guides),
      guidesDeMemesCollections: await guide.deMemesCollections(this.entrepotGuide),
      collectionsGuides: collectionsGuidesDisponibles(guides).filter(({ nom }) => guide.collections.includes(nom)),
    };
  }

  async collectionGuides(routeDemandée: string) {
    if (!routeDemandée.startsWith('/guides/collections/')) return;
    const guides = await this.entrepotGuide.tous();
    const collection = collectionsGuidesDisponibles(guides).find(({ chemin }) => chemin === routeDemandée);
    if (!collection) throw new PageIntrouvable(routeDemandée);
    const guidesPubliés = guides.filter((guide) => guide.estPublie());
    return {
      collection,
      guides: regroupeGuidesEtTraductions(
        guidesPubliés.filter((guide) => guide.collections.includes(collection.nom)),
        guidesPubliés
      ),
    };
  }

  async financement(routeDemandée: string) {
    const idFinancement = routeDemandée.match(/\/financements\/(.*)/)?.[1];
    if (!idFinancement) return;
    const financement = await this.entrepôtFinancement.parId(Number(idFinancement));
    if (!financement) throw new PageIntrouvable(routeDemandée);
    return financement;
  }

  codeRegionContact(routeDemandée: string): CodeRégion | undefined {
    const idRegion = routeDemandée.match(/\/contacts\/([^/]+)\/?$/)?.[1]?.toUpperCase();
    return estCodeRegion(idRegion) ? idRegion : undefined;
  }

  async article(routeDemandée: string): Promise<Article | undefined> {
    const slugArticle = routeDemandée.match(/\/conseils-cyber\/(.*)/)?.[1];
    if (slugArticle) {
      const article = await this.entrepôtArticle.articleDeBlogParSlug(slugArticle);
      if (!article) throw new PageIntrouvable(routeDemandée);
      return article;
    }

    if (routeDemandée.match(/\/kit-relais/)) {
      return this.entrepôtArticle.kitRelais();
    }
  }

  async itemsCyber(routeDemandée: string): Promise<ItemCyber | undefined> {
    const chemin = routeDemandée.split('?', 1)[0];
    const fiche = chemin.match(/^\/(services|ressources)\/([^/?]+)\/?$/i);
    if (!fiche) return;

    const [, collection, segment] = fiche;
    let nom: string;
    try {
      nom = decodeURIComponent(segment);
    } catch {
      return;
    }

    const item = await this.entrepôtItemsCyber.parNom(nom);
    if (!item) return;

    const typologieCompatible =
      collection.toLowerCase() === 'services'
        ? item.typologie === 'service'
        : item.typologie === 'outil' || item.typologie === 'contenu';
    return typologieCompatible ? item : undefined;
  }
}
