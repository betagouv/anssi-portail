/**
 * Répartition des blocs du document sur des pages de hauteur fixe.
 *
 * Les hauteurs sont mesurées dans le DOM par l'appelant, dans une unité unique (celle de `hauteurPage`) :
 * ce module ne connaît aucune dimension. Les marges de deux éléments successifs fusionnent (la plus grande
 * l'emporte), comme dans le flux normal, et celle du dernier élément d'une page compte dans la hauteur occupée.
 */

export type UnitéMesurée = { hauteur: number; margeHaut: number; margeBas: number };

export type BlocMesuré =
  /** Titre : reste toujours sur la même page que ce qui le suit. */
  | { type: 'titre'; unité: UnitéMesurée }
  /** Paragraphe, signature : jamais coupé. */
  | { type: 'insécable'; unité: UnitéMesurée }
  /** Liste : coupée entre deux éléments. `margeBas` d'un élément est son espacement avec le suivant. */
  | { type: 'liste'; éléments: UnitéMesurée[]; margeHaut: number; margeBas: number }
  /** Tableau : coupé entre deux lignes, l'en-tête est répété sur chaque page. */
  | {
      type: 'tableau';
      entête: number;
      lignes: number[];
      /** Hauteur des bordures et du reste du tableau qui n'appartient ni à l'en-tête ni aux lignes. */
      hauteurFixe: number;
      margeHaut: number;
      margeBas: number;
    };

/** Partie d'un bloc posée sur une page. `début` et `fin` (exclue) désignent des éléments de liste ou des lignes. */
type FragmentPage =
  | { indexBloc: number; sorte: 'bloc' }
  | { indexBloc: number; sorte: 'plage'; début: number; fin: number };

export type PagePaginée = {
  fragments: FragmentPage[];
  /** Un bloc plus haut qu'une page occupe seul une page qui déborde. */
  étendue: boolean;
};

type Morceau = {
  indexBloc: number;
  /** Position dans le bloc, pour les listes et les tableaux ; `undefined` pour un bloc entier. */
  indexMorceau?: number;
  hauteur: number;
  /** Hauteur supplémentaire quand le morceau ouvre un fragment (en-tête de tableau répété). */
  hauteurOuverture: number;
  margeHaut: number;
  margeHautOuverture: number;
  margeBas: number;
  margeBasFermeture: number;
  dernier: boolean;
  titre: boolean;
};

const morceauxDuBloc = (bloc: BlocMesuré, indexBloc: number): Morceau[] => {
  switch (bloc.type) {
    case 'titre':
    case 'insécable':
      return [
        {
          indexBloc,
          hauteur: bloc.unité.hauteur,
          hauteurOuverture: 0,
          margeHaut: bloc.unité.margeHaut,
          margeHautOuverture: bloc.unité.margeHaut,
          margeBas: bloc.unité.margeBas,
          margeBasFermeture: bloc.unité.margeBas,
          dernier: true,
          titre: bloc.type === 'titre',
        },
      ];
    case 'liste':
      return bloc.éléments.map((élément, indexMorceau) => ({
        indexBloc,
        indexMorceau: indexMorceau,
        hauteur: élément.hauteur,
        hauteurOuverture: 0,
        margeHaut: 0,
        margeHautOuverture: bloc.margeHaut,
        margeBas: élément.margeBas,
        margeBasFermeture: Math.max(élément.margeBas, bloc.margeBas),
        dernier: indexMorceau === bloc.éléments.length - 1,
        titre: false,
      }));
    case 'tableau': {
      if (bloc.lignes.length === 0) {
        return [
          {
            indexBloc,
            hauteur: bloc.entête + bloc.hauteurFixe,
            hauteurOuverture: 0,
            margeHaut: bloc.margeHaut,
            margeHautOuverture: bloc.margeHaut,
            margeBas: bloc.margeBas,
            margeBasFermeture: bloc.margeBas,
            dernier: true,
            titre: false,
          },
        ];
      }
      return bloc.lignes.map((hauteur, indexMorceau) => ({
        indexBloc,
        indexMorceau: indexMorceau,
        hauteur,
        hauteurOuverture: bloc.entête + bloc.hauteurFixe,
        margeHaut: 0,
        margeHautOuverture: bloc.margeHaut,
        margeBas: 0,
        margeBasFermeture: bloc.margeBas,
        dernier: indexMorceau === bloc.lignes.length - 1,
        titre: false,
      }));
    }
  }
};

type État = {
  /** Hauteur occupée, sans la marge basse du dernier élément. */
  occupée: number;
  margeEnAttente: number;
  vide: boolean;
  dernierBloc: number | undefined;
};

const étatInitial = (): État => ({ occupée: 0, margeEnAttente: 0, vide: true, dernierBloc: undefined });

const pose = (état: État, morceau: Morceau): État => {
  const ouvre = état.dernierBloc !== morceau.indexBloc;
  const margeHaut = ouvre ? morceau.margeHautOuverture : morceau.margeHaut;
  const espace = état.vide ? margeHaut : Math.max(état.margeEnAttente, margeHaut);
  return {
    occupée: état.occupée + espace + (ouvre ? morceau.hauteurOuverture : 0) + morceau.hauteur,
    margeEnAttente: morceau.dernier ? morceau.margeBasFermeture : morceau.margeBas,
    vide: false,
    dernierBloc: morceau.indexBloc,
  };
};

export const pagine = (blocs: BlocMesuré[], hauteurPage: number): PagePaginée[] => {
  const pages: PagePaginée[] = [];
  let état = étatInitial();
  let page: PagePaginée | undefined;

  const nouvellePage = () => {
    page = { fragments: [], étendue: false };
    pages.push(page);
    état = étatInitial();
    return page;
  };

  const tient = (morceaux: Morceau[]) => {
    const simulé = morceaux.reduce(pose, état);
    const dernier = morceaux[morceaux.length - 1];
    return simulé.occupée + dernier.margeBasFermeture <= hauteurPage;
  };

  const place = (morceau: Morceau) => {
    const pageCourante = page ?? nouvellePage();
    const fragment = pageCourante.fragments[pageCourante.fragments.length - 1];
    if (fragment?.indexBloc === morceau.indexBloc && fragment.sorte === 'plage') {
      fragment.fin = (morceau.indexMorceau ?? 0) + 1;
    } else if (morceau.indexMorceau === undefined) {
      pageCourante.fragments.push({ indexBloc: morceau.indexBloc, sorte: 'bloc' });
    } else {
      pageCourante.fragments.push({
        indexBloc: morceau.indexBloc,
        sorte: 'plage',
        début: morceau.indexMorceau,
        fin: morceau.indexMorceau + 1,
      });
    }
    état = pose(état, morceau);
    if (état.occupée + morceau.margeBasFermeture > hauteurPage) pageCourante.étendue = true;
  };

  /** Pose des morceaux qui doivent rester ensemble : s'ils ne tiennent pas, ils passent à la page suivante. */
  const placeGroupe = (morceaux: Morceau[]) => {
    if (!page) nouvellePage();
    if (!état.vide && !tient(morceaux)) nouvellePage();
    morceaux.forEach((morceau) => {
      if (!état.vide && !tient([morceau])) nouvellePage();
      place(morceau);
    });
  };

  let titresEnAttente: Morceau[] = [];
  blocs.forEach((bloc, indexBloc) => {
    const morceaux = morceauxDuBloc(bloc, indexBloc);
    if (morceaux[0]?.titre) {
      titresEnAttente.push(...morceaux);
      return;
    }
    const [premier, ...suite] = morceaux;
    placeGroupe([...titresEnAttente, premier]);
    titresEnAttente = [];
    suite.forEach((morceau) => placeGroupe([morceau]));
  });
  if (titresEnAttente.length > 0) placeGroupe(titresEnAttente);

  return pages.length > 0 ? pages : [{ fragments: [], étendue: false }];
};
