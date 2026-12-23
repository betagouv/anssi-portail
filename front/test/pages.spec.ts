import { describe, expect, it } from 'vitest';

import { pages } from '../src/pages';

describe('Les déclarations de pages', () => {
  it('inclut l’accueil, la connexion et les financements dans le sitemap parmi les routes personnalisées', () => {
    const pagesPersonnaliséesDuSitemap = [...pages.values()].filter(
      ({ route }) => typeof route === 'object' && route.inclureDansSitemap
    );
    expect(pagesPersonnaliséesDuSitemap.map(({ slug }) => slug).sort()).toEqual(['/', '/connexion', '/financements']);
    for (const page of pagesPersonnaliséesDuSitemap) {
      expect(page.noindex).not.toBe(true);
    }
  });

  it('déclare un composant pour chaque page', () => {
    for (const page of pages.values()) {
      expect(page.composant).toBeDefined();
    }
  });
});
