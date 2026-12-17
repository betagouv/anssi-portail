import { describe, expect, it } from 'vitest';

import { pagine, type BlocMesuré, type UnitéMesurée } from '@generateur-pssi/document/pagination';

const hauteurPage = 100;

const unité = (hauteur: number, margeHaut = 0, margeBas = 0): UnitéMesurée => ({ hauteur, margeHaut, margeBas });
const titre = (hauteur: number, margeHaut = 0, margeBas = 0): BlocMesuré => ({
  type: 'titre',
  unité: unité(hauteur, margeHaut, margeBas),
});
const paragraphe = (hauteur: number, margeHaut = 0, margeBas = 0): BlocMesuré => ({
  type: 'insécable',
  unité: unité(hauteur, margeHaut, margeBas),
});
const liste = (hauteurs: number[], margeElement = 0, margeHaut = 0, margeBas = 0): BlocMesuré => ({
  type: 'liste',
  éléments: hauteurs.map((hauteur) => unité(hauteur, 0, margeElement)),
  margeHaut,
  margeBas,
});
const tableau = (entête: number, lignes: number[], hauteurFixe = 0): BlocMesuré => ({
  type: 'tableau',
  entête,
  lignes,
  hauteurFixe,
  margeHaut: 0,
  margeBas: 0,
});

describe("La pagination de l'aperçu", () => {
  it('produit une page vide pour un document vide', () => {
    expect(pagine([], hauteurPage)).toEqual([{ fragments: [], étendue: false }]);
  });

  it('garde sur une page les blocs qui tiennent ensemble', () => {
    const pages = pagine([titre(10), paragraphe(30), paragraphe(40)], hauteurPage);

    expect(pages).toHaveLength(1);
    expect(pages[0].fragments).toEqual([
      { indexBloc: 0, sorte: 'bloc' },
      { indexBloc: 1, sorte: 'bloc' },
      { indexBloc: 2, sorte: 'bloc' },
    ]);
  });

  it('passe à la page suivante quand un paragraphe ne tient plus', () => {
    const pages = pagine([paragraphe(60), paragraphe(60)], hauteurPage);

    expect(pages.map(({ fragments }) => fragments.map(({ indexBloc }) => indexBloc))).toEqual([[0], [1]]);
  });

  it('ne laisse jamais un titre seul en bas de page', () => {
    const pages = pagine([paragraphe(80), titre(10), paragraphe(30)], hauteurPage);

    expect(pages.map(({ fragments }) => fragments.map(({ indexBloc }) => indexBloc))).toEqual([[0], [1, 2]]);
  });

  it('emmène ensemble plusieurs titres consécutifs avec le bloc qui les suit', () => {
    const pages = pagine([paragraphe(70), titre(10), titre(10), paragraphe(30)], hauteurPage);

    expect(pages.map(({ fragments }) => fragments.map(({ indexBloc }) => indexBloc))).toEqual([[0], [1, 2, 3]]);
  });

  it('garde un titre avec le premier élément de la liste qui le suit, pas avec toute la liste', () => {
    const pages = pagine([paragraphe(60), titre(10), liste([20, 20, 20])], hauteurPage);

    expect(pages[0].fragments).toEqual([
      { indexBloc: 0, sorte: 'bloc' },
      { indexBloc: 1, sorte: 'bloc' },
      { indexBloc: 2, sorte: 'plage', début: 0, fin: 1 },
    ]);
    expect(pages[1].fragments).toEqual([{ indexBloc: 2, sorte: 'plage', début: 1, fin: 3 }]);
  });

  it('coupe une liste entre deux éléments', () => {
    const pages = pagine([liste([40, 40, 40, 40])], hauteurPage);

    expect(pages.map(({ fragments }) => fragments)).toEqual([
      [{ indexBloc: 0, sorte: 'plage', début: 0, fin: 2 }],
      [{ indexBloc: 0, sorte: 'plage', début: 2, fin: 4 }],
    ]);
  });

  it("coupe un tableau entre deux lignes et compte l'en-tête répété sur chaque page", () => {
    const pages = pagine([tableau(20, [30, 30, 30, 30])], hauteurPage);

    expect(pages.map(({ fragments }) => fragments)).toEqual([
      [{ indexBloc: 0, sorte: 'plage', début: 0, fin: 2 }],
      [{ indexBloc: 0, sorte: 'plage', début: 2, fin: 4 }],
    ]);
  });

  it("pose un tableau sans ligne d'un seul tenant", () => {
    const pages = pagine([paragraphe(80), tableau(30, [])], hauteurPage);

    expect(pages.map(({ fragments }) => fragments)).toEqual([
      [{ indexBloc: 0, sorte: 'bloc' }],
      [{ indexBloc: 1, sorte: 'bloc' }],
    ]);
  });

  it('fusionne les marges de deux blocs successifs au lieu de les additionner', () => {
    expect(pagine([paragraphe(30, 0, 30), paragraphe(30, 30, 0)], hauteurPage)).toHaveLength(1);
    expect(pagine([paragraphe(35, 0, 30), paragraphe(35, 30, 0)], hauteurPage)).toHaveLength(1);
    expect(pagine([paragraphe(35, 0, 30), paragraphe(35, 40, 0)], hauteurPage)).toHaveLength(2);
  });

  it('compte la marge basse du dernier bloc de la page', () => {
    expect(pagine([paragraphe(90, 0, 10)], hauteurPage)).toHaveLength(1);
    expect(pagine([paragraphe(90, 0, 10), paragraphe(1)], hauteurPage)).toHaveLength(2);
  });

  it('compte la marge haute du premier bloc de la page', () => {
    expect(pagine([paragraphe(80, 20)], hauteurPage)[0].étendue).toBe(false);
    expect(pagine([paragraphe(90, 20)], hauteurPage)[0].étendue).toBe(true);
  });

  it('étend la page quand un bloc est plus haut que la page, puis repart sur une page normale', () => {
    const pages = pagine([paragraphe(250), paragraphe(20)], hauteurPage);

    expect(pages.map(({ étendue }) => étendue)).toEqual([true, false]);
    expect(pages[1].fragments).toEqual([{ indexBloc: 1, sorte: 'bloc' }]);
  });

  it('utilise la hauteur de page transmise, sans dimension fixe', () => {
    expect(pagine([paragraphe(150)], 200)).toHaveLength(1);
    expect(pagine([paragraphe(150), paragraphe(60)], 200)).toHaveLength(2);
  });
});
