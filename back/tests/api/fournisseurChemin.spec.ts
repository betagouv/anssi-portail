import { describe, expect, it } from 'vitest';

import { ErreurTraverséeDeChemin } from '@api/erreurs.js';
import { construisListeFichiersDuSite, FichierInconnu, fournisseurChemin, siteFront } from '@api/fournisseurChemin.js';

describe('le fournisseurChemin', () => {
  describe("lorsqu'on récupère un fichier", () => {
    it('rejette ../etc/passwd', () => {
      expect(() => fournisseurChemin.jekyll.page('../etc/passwd')).toThrow(
        expect.objectContaining({
          constructor: ErreurTraverséeDeChemin,
          message: expect.stringMatching(/Tentative de path traversal/),
        })
      );
    });

    it('rejette ..%2fetc%2fpasswd (URL-encoded)', () => {
      expect(() => fournisseurChemin.jekyll.page('..%2fetc%2fpasswd')).toThrow(
        expect.objectContaining({
          constructor: ErreurTraverséeDeChemin,
          message: expect.stringMatching(/Tentative de path traversal/),
        })
      );
    });

    it('rejette ../../etc/passwd', () => {
      expect(() => fournisseurChemin.jekyll.page('../../etc/passwd')).toThrow(
        expect.objectContaining({
          constructor: ErreurTraverséeDeChemin,
          message: expect.stringMatching(/Tentative de path traversal/),
        })
      );
    });

    it('accepte index', () => {
      siteFront.fichiers = () => [`${process.cwd()}/front/_site/index/index.html`];

      expect(() => fournisseurChemin.jekyll.page('index')).not.toThrow();
    });

    it('refuse un fichier qui ne se trouve pas dans le site', () => {
      siteFront.fichiers = () => [];

      expect(() => fournisseurChemin.jekyll.page('inconnue')).toThrow(
        expect.objectContaining({
          constructor: FichierInconnu,
          message: expect.stringMatching(/Fichier inconnu .*_site\/inconnue\/index\.html/),
        })
      );
    });
  });

  describe('sur construction de la liste des fichiers autorisés', () => {
    it('retourne la liste des fichiers', () => {
      const fichiers = construisListeFichiersDuSite('tests/ressources/_site');

      expect(fichiers[0]).toBe(`${process.cwd()}/tests/ressources/_site/contacts`);
      expect(fichiers[1]).toBe(`${process.cwd()}/tests/ressources/_site/contacts/index.html`);
    });
  });
});
