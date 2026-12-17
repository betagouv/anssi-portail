import { JSDOM } from 'jsdom';

import type { RésolveurDePage } from '../resolveurDePage.js';
import { AdaptateurDom } from './adaptateurDom.js';

export interface FournisseurLienCanonique {
  lienCanonique(routeDemandée: string, href: string | null | undefined): Promise<string | undefined>;
}

export class LienCanoniquePagesStatiques implements FournisseurLienCanonique {
  async lienCanonique(routeDemandée: string, href: string | null | undefined) {
    if (href === undefined) return;
    return (href ?? '').replace(/\/(financements|guides|conseils-cyber|contacts)$/, routeDemandée);
  }
}

export class LienCanoniqueItmesCyber implements FournisseurLienCanonique {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async lienCanonique(routeDemandée: string, href: string | null | undefined) {
    const item = await this.résolveurDePage.itemsCyber(routeDemandée);
    if (!item) return;

    return href?.replace(/\/fiche-item-cyber$/, item.id) ?? item.id;
  }
}

export class AdaptateurLienCanonique implements AdaptateurDom {
  constructor(private readonly fournisseurs: FournisseurLienCanonique[]) {}

  async adapte(dom: JSDOM, routeDemandée: string) {
    const document = dom.window.document;
    const lienCanonique = document.querySelector('link[rel="canonical"]');
    const href = lienCanonique?.getAttribute('href');

    const liens = await Promise.all(this.fournisseurs.map((f) => f.lienCanonique(routeDemandée, href)));
    const nouveauHref = liens.find((lien) => lien !== undefined);
    if (nouveauHref === undefined) return;

    if (href !== null || nouveauHref === '') lienCanonique?.setAttribute('href', nouveauHref);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', nouveauHref);
  }
}
