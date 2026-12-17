import type { JSDOM } from 'jsdom';

import type { RésolveurDePage } from '../resolveurDePage.js';
import type { AdaptateurDom } from './adaptateurDom.js';

type DonnéesLiéesJson = Record<string, unknown>;

type TransformationDonnéesLiéesJson = (données: DonnéesLiéesJson) => DonnéesLiéesJson | undefined;

const estObjetJson = (valeur: unknown): valeur is DonnéesLiéesJson =>
  typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);

export interface FournisseurDeDonnéesLiéesJson {
  transformation(
    routeDemandée: string,
    lienCanonique: string | null
  ): Promise<TransformationDonnéesLiéesJson | undefined>;
}

export class DonnéesLiéesJsonItemCyber implements FournisseurDeDonnéesLiéesJson {
  constructor(private readonly résolveurDePage: RésolveurDePage) {}

  async transformation(
    routeDemandée: string,
    lienCanonique: string | null
  ): Promise<TransformationDonnéesLiéesJson | undefined> {
    const item = await this.résolveurDePage.itemsCyber(routeDemandée);
    if (!item) return;

    return (données) => {
      if (données['@type'] === 'GovernmentService') {
        données.name = item.nom;
        données.description = item.description;
        données.url = lienCanonique ?? item.id;
        if (item.lienExterne) {
          données.availableChannel = { '@type': 'ServiceChannel', serviceUrl: item.lienExterne };
        }
        return données;
      }

      if (données['@type'] === 'BreadcrumbList' && Array.isArray(données.itemListElement)) {
        const entréeFiche: unknown = données.itemListElement[2];
        if (estObjetJson(entréeFiche)) {
          entréeFiche.name = item.nom;
          return données;
        }
      }
    };
  }
}

export class AdaptateurDonnéesLiéesJson implements AdaptateurDom {
  constructor(private readonly fournisseurs: FournisseurDeDonnéesLiéesJson[]) {}

  async adapte(dom: JSDOM, routeDemandée: string) {
    const document = dom.window.document;
    const lienCanonique = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
    const transformations = await Promise.all(
      this.fournisseurs.map((f) => f.transformation(routeDemandée, lienCanonique))
    );
    const transforme = transformations.find((transformation) => transformation !== undefined);
    if (!transforme) return;

    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      const données: unknown = JSON.parse(script.textContent ?? '{}');
      if (!estObjetJson(données)) continue;

      const donnéesTransformées = transforme(données);
      if (donnéesTransformées) {
        script.textContent = JSON.stringify(donnéesTransformées).replaceAll('<', '\\u003c');
      }
    }
  }
}
