import { describe, expect, it } from 'vitest';

import { destinationAprèsConnexion } from '@api/routesPagesConnectees.js';

describe("L'URL de redirection après connexion", () => {
  it('autorise les pages connectées fixes', () => {
    expect(destinationAprèsConnexion('/ma-maturite')).toBe('/ma-maturite');
    expect(destinationAprèsConnexion('/parcours-complet')).toBe('/parcours-complet');
    expect(destinationAprèsConnexion('/favoris')).toBe('/favoris');
    expect(destinationAprèsConnexion('/generateur-pssi')).toBe('/generateur-pssi');
  });

  it('autorise les pages connectées fixes avec paramètres et fragment', () => {
    expect(destinationAprèsConnexion('/favoris?tri=recent#liste')).toBe('/favoris?tri=recent#liste');
  });

  it('autorise les pages connectées dynamiques', () => {
    expect(destinationAprèsConnexion('/modules/42')).toBe('/modules/42');
    expect(destinationAprèsConnexion('/mesures/une-mesure/')).toBe('/mesures/une-mesure/');
  });

  it('interdit une page publique', () => {
    expect(destinationAprèsConnexion('/catalogue')).toBeUndefined();
    expect(destinationAprèsConnexion('/?')).toBeUndefined();
  });

  it('interdit les URL externes', () => {
    expect(destinationAprèsConnexion('https://example.com/favoris')).toBeUndefined();
    expect(destinationAprèsConnexion('//example.com/favoris')).toBeUndefined();
    expect(destinationAprèsConnexion('javascript:alert(1)')).toBeUndefined();
  });
});
