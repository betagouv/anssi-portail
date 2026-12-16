import DOMPurify from 'isomorphic-dompurify';
import { JSDOM } from 'jsdom';

import { libellesRegionsContacts } from '@metier/contacts/libellesRegions.js';
import type { EntrepôtItemsCyber } from '@metier/items-cyber/entrepotItemsCyber.js';

import { RésolveurDePage } from '../resolveurDePage.js';
import { AdaptateurDom } from './adaptateurDom.js';

export interface FournisseurDeMétadonnées {
  description(routeDemandée: string): Promise<string | undefined>;
}

export class MétadonnéesDeGuide implements FournisseurDeMétadonnées {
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

export class MétadonnéesDeFinancement implements FournisseurDeMétadonnées {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const financement = await this.résolveurDePage.financement(route);
    return financement ? `${financement.nom} (${financement.périmètresGéographiques})` : undefined;
  }
}

export class MétadonnéesDeContactsRegion implements FournisseurDeMétadonnées {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const codeRegion = this.résolveurDePage.codeRegionContact(route);
    return codeRegion
      ? `Des contacts cyber de proximité ${libellesRegionsContacts[codeRegion]} pour vous orienter et répondre à vos questions.`
      : undefined;
  }
}

export class MétadonnéesDArticle implements FournisseurDeMétadonnées {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async description(route: string) {
    const article = await this.résolveurDePage.article(route);
    return article?.description;
  }
}

export class AdaptateurMétadonnées implements AdaptateurDom {
  constructor(private readonly fournisseurs: FournisseurDeMétadonnées[]) {}

  async adapte(dom: JSDOM, routeDemandée: string) {
    const descriptions = await Promise.all(this.fournisseurs.map((f) => f.description(routeDemandée)));
    const description = descriptions.find((t) => t !== undefined);
    if (!description) {
      return;
    }

    renseigneDescription(dom.window.document, description);
  }
}

const renseigneDescription = (document: Document, description: string) => {
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
};

export class AdaptateurMétadonnéesFichesItemCyber implements AdaptateurDom {
  constructor(private readonly entrepôtItemsCyber: EntrepôtItemsCyber) {}

  async adapte(dom: JSDOM, route: string) {
    const document = dom.window.document;
    if (!document.getElementById('fiche-item-cyber')) return;

    const fiche = /^\/(services|ressources)\/([^/?]+)$/i.exec(route.split('?', 1)[0]);
    if (!fiche) return;

    const [, collection, segment] = fiche;
    let nom: string;
    try {
      nom = decodeURIComponent(segment);
    } catch {
      return;
    }

    const item = await this.entrepôtItemsCyber.parNom(nom);
    if (item?.id !== `/${collection.toLowerCase()}/${nom}`) return;

    document.title = item.titreHtml;
    const canonique = document.querySelector('link[rel="canonical"]');
    const href = canonique?.getAttribute('href')?.replace(/\/fiche-item-cyber$/, item.id);
    if (href) canonique?.setAttribute('href', href);
    const métadonnées = {
      'meta[property="og:url"]': href ?? item.id,
      'meta[property="og:title"]': item.titreHtml,
      'meta[name="twitter:title"]': item.titreHtml,
    };
    for (const [sélecteur, valeur] of Object.entries(métadonnées)) {
      document.querySelector(sélecteur)?.setAttribute('content', valeur);
    }

    renseigneDescription(document, item.metaDescription ?? '');

    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      const données = JSON.parse(script.textContent ?? '{}');
      if (données['@type'] === 'GovernmentService') {
        données.name = item.nom;
        données.description = item.description;
        données.url = href ?? item.id;
        if (item.lienExterne) {
          données.availableChannel = { '@type': 'ServiceChannel', serviceUrl: item.lienExterne };
        }
      } else if (données['@type'] === 'BreadcrumbList') {
        données.itemListElement[2].name = item.nom;
      } else {
        continue;
      }
      script.textContent = JSON.stringify(données).replaceAll('<', '\\u003c');
    }
  }
}
