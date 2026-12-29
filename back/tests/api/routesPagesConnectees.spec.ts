import { describe, expect, it } from 'vitest';

import { destinationAprèsConnexion } from '@api/routesPagesConnectees.js';

import { fauxAdaptateurRenduPage } from './fauxObjets.js';

const destinationAutorisée = destinationAprèsConnexion(fauxAdaptateurRenduPage.pages);
describe("L'URL de redirection après connexion", () => {
  it('autorise les pages connectées fixes', () => {
    expect(destinationAutorisée('/ma-maturite')).toBe('/ma-maturite');
    expect(destinationAutorisée('/parcours-complet')).toBe('/parcours-complet');
    expect(destinationAutorisée('/favoris')).toBe('/favoris');
    expect(destinationAutorisée('/generateur-pssi')).toBe('/generateur-pssi');
  });

  it('autorise les pages connectées fixes avec paramètres et fragment', () => {
    expect(destinationAutorisée('/favoris?tri=recent#liste')).toBe('/favoris?tri=recent#liste');
  });

  it('autorise les pages connectées dynamiques', () => {
    expect(destinationAutorisée('/modules/42')).toBe('/modules/42');
    expect(destinationAutorisée('/mesures/une-mesure/')).toBe('/mesures/une-mesure/');
  });

  it('interdit une page publique', () => {
    expect(destinationAutorisée('/catalogue')).toBeUndefined();
    expect(destinationAutorisée('/?')).toBeUndefined();
  });

  it('interdit les URL externes', () => {
    expect(destinationAutorisée('https://example.com/favoris')).toBeUndefined();
    expect(destinationAutorisée('//example.com/favoris')).toBeUndefined();
    expect(destinationAutorisée('javascript:alert(1)')).toBeUndefined();
  });
});
