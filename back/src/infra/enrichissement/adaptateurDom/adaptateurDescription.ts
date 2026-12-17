import DOMPurify from 'isomorphic-dompurify';
import { JSDOM } from 'jsdom';

import { libellesRegionsContacts } from '@metier/contacts/libellesRegions.js';

import { RésolveurDePage } from '../resolveurDePage.js';
import { AdaptateurDom } from './adaptateurDom.js';

export interface FournisseurDeDescription {
  description(routeDemandée: string): Promise<string | undefined>;
}

export class DescriptionDeGuide implements FournisseurDeDescription {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const guide = await this.résolveurDePage.guide(route);
    if (!guide) return undefined;

    return DOMPurify.sanitize(guide.description, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
    });
  }
}

export class DescriptionDeFinancement implements FournisseurDeDescription {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const financement = await this.résolveurDePage.financement(route);
    return financement ? `${financement.nom} (${financement.périmètresGéographiques})` : undefined;
  }
}

export class DescriptionDeContactsRegion implements FournisseurDeDescription {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const codeRegion = this.résolveurDePage.codeRegionContact(route);
    return codeRegion
      ? `Des contacts cyber de proximité ${libellesRegionsContacts[codeRegion]} pour vous orienter et répondre à vos questions.`
      : undefined;
  }
}

export class DescriptionDArticle implements FournisseurDeDescription {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const article = await this.résolveurDePage.article(route);
    return article?.description;
  }
}

export class DescriptionDItemCyber implements FournisseurDeDescription {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const item = await this.résolveurDePage.itemsCyber(route);
    return item?.metaDescription;
  }
}

export class AdaptateurDescription implements AdaptateurDom {
  constructor(private readonly fournisseurs: FournisseurDeDescription[]) {}

  async adapte(dom: JSDOM, routeDemandée: string) {
    const descriptions = await Promise.all(this.fournisseurs.map((f) => f.description(routeDemandée)));
    const description = descriptions.find((t) => t !== undefined);
    if (!description) {
      return;
    }

    for (const sélecteur of [
      'meta[name="description"]',
      'meta[property="og:description"]',
      'meta[name="twitter:description"]',
    ]) {
      dom.window.document.querySelector(sélecteur)?.setAttribute('content', description);
    }
  }
}
