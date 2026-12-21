import { describe, expect, test } from 'vitest';

import { élémentLePlusVisible, ratioEspaceOccupé } from '@catalogue/items-cyber/scroll';

describe('Pour la synchronisation avec le scroll', () => {
  describe("le calcul de visibilité d'un élément", () => {
    const etat = (top: number, hauteur: number) => ({ top, hauteur, hauteurFenetre: 100 });
    test('retourne la proportion visible pour un élément court au milieu de la fenêtre', () => {
      expect(ratioEspaceOccupé(etat(50, 20))).toBe(0.2);
    });

    test("retourne 0 lorsque l'élément est au-dessus", () => {
      const ratio = ratioEspaceOccupé(etat(-100, 10));

      expect(ratio).toBe(0);
    });

    test("retourne 0.5 lorsque l'élément occupe la moitié supérieure de la fenêtre", () => {
      const ratio = ratioEspaceOccupé(etat(0, 50));

      expect(ratio).toBe(0.5);
    });

    test("retourne 0 lorsque l'élément est au-dessous de la fenêtre", () => {
      const ratio = ratioEspaceOccupé(etat(200, 50));

      expect(ratio).toBe(0);
    });

    test("retourne la proportion visible lorsque l'élément dépasse par en-dessous", () => {
      const ratio = ratioEspaceOccupé(etat(0, 250));

      expect(ratio).toBe(1);
    });

    test("retourne la proportion visible lorsque l'élément dépasse par au-dessus et occupe tout l'espace", () => {
      const ratio = ratioEspaceOccupé(etat(-50, 150));

      expect(ratio).toBe(1);
    });

    test("retourne la proportion visible lorsque l'élément dépasse par au-dessus et n'occupe pas tout l'espace", () => {
      const ratio = ratioEspaceOccupé(etat(-50, 100));

      expect(ratio).toBe(0.5);
    });

    test("retourne la proportion visible lorsque l'élément dépasse par en-dessous et n'occupe pas tout l'espace", () => {
      const ratio = ratioEspaceOccupé(etat(60, 100));

      expect(ratio).toBe(0.4);
    });
  });

  describe("le calcul de l'élément le plus visible", () => {
    test("renvoie l'élément qui occupe le plus d'espace", () => {
      const fenêtre = 100;
      const mini = { getBoundingClientRect: () => ({ top: 0, height: 30 }) };
      const maxi = { getBoundingClientRect: () => ({ top: 30, height: 70 }) };

      const lePlusVisible = élémentLePlusVisible([mini, maxi], fenêtre);

      expect(lePlusVisible).toEqual(maxi);
    });

    test('renvoie null si tous les éléments sont invisibles', () => {
      const fenêtre = 100;
      const invisible1 = {
        getBoundingClientRect: () => ({ top: -100, height: 20 }),
      };
      const invisible2 = {
        getBoundingClientRect: () => ({ top: -80, height: 40 }),
      };

      const lePlusVisible = élémentLePlusVisible([invisible1, invisible2], fenêtre);

      expect(lePlusVisible).toBe(null);
    });
  });
});
