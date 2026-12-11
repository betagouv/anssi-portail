import { untrack } from 'svelte';
import { SvelteURLSearchParams } from 'svelte/reactivity';

type ExtraisValeur = {
  <T>(cle: string): T | undefined;
  <T>(cle: string, defaut: T): T;
  <T, U = T | null>(cle: string, defaut: U): T | U | null;
};

export type FragmentDeNavigation = {
  section?: string | undefined;
  change: <T>(cle: string, valeur: T | T[]) => void;
  changeSection: (section: string | undefined, actualise: boolean) => void;
  extraisTableau: <T>(cle: string) => T[];
  extraisValeur: ExtraisValeur;
  actualise: () => string;
};

const fragmentSansComportement: FragmentDeNavigation = {
  section: undefined,
  change: () => {},
  changeSection: () => {},
  extraisTableau: () => [],
  extraisValeur: () => undefined,
  actualise: () => '',
};

const nettoie = (hash: string | undefined): string => hash?.replace(/^#/, '') ?? '';

const navigueVersFragment = async (fragment: string, replace = false) => {
  if (import.meta.env.MSC_SVELTEKIT) {
    const oldURL = window.location.href;
    const destination = new URL(fragment, oldURL);
    if (destination.href === oldURL) return;
    const { goto } = await import('$app/navigation');
    await goto(destination, { reset: false, replace });
    // Les onglets et filtres écoutent hashchange. Une navigation Kit ne le déclenche pas.
    if (window.location.href === destination.href) {
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: destination.href }));
    }
  } else if (replace) {
    window.location.replace(fragment);
  } else {
    window.location.hash = fragment;
  }
};

// Le commit fbc0aa3f oblige à séparer les segments du fragment via un /, tout autre séparateur
// peut amener des comportement non voulus.
// Redirection nécessaire pour la gestion de potentiels favoris d'utilisateurs sur l'ancienne structure d'URL
export const réécritFragmentDepuis = (fragments: string[], ancienSéparateur: '&') => {
  const fragmentActuel = window.location.hash;
  const fragmentsAvecAncienSéparateur = fragments.map((fragment) => `${fragment}${ancienSéparateur}`);
  const fragmentActuelContientAncienSéparateur = fragmentsAvecAncienSéparateur.some((fragment) =>
    fragmentActuel.startsWith(fragment)
  );

  if (fragmentActuelContientAncienSéparateur) {
    void navigueVersFragment(fragmentActuel.replace(ancienSéparateur, '/'), true);
  }
};

export const extraisSegmentsDuFragment = (hash: string | undefined): string[] =>
  nettoie(hash).split('?')[0].split('/').filter(Boolean);

export const creeLeFragmentDeNavigation = (hash?: string): FragmentDeNavigation => {
  if (hash === undefined && typeof window === 'undefined') {
    return fragmentSansComportement;
  }

  let section = $state<string | undefined>(undefined);
  let filtres: Record<string, string[]> = $state({});
  const initialise = (hash: string) => {
    const [sectionActive, reste = ''] = nettoie(hash).split('?');
    filtres = Object.fromEntries(
      [...new SvelteURLSearchParams(reste)]
        .filter(([, valeur]) => valeur)
        .map(([cle, valeur]) => [cle, valeur.split(',').filter(Boolean)])
    );
    section = sectionActive || undefined;
  };
  initialise(hash ?? window.location.hash);
  $effect(() => {
    const change = () => initialise(window.location.hash);
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  });
  const serialise = (): string => {
    const chaineFiltres = Object.entries(filtres)
      .filter(([, v]) => v.length > 0)
      .map(([k, v]) => `${k}=${v.join(',')}`)
      .join('&');
    return '#' + (section ?? '') + (chaineFiltres.length ? `?${chaineFiltres}` : '');
  };
  const actualiseInterne = () => {
    return untrack(() => {
      const nouveauHash = serialise();
      if (typeof window !== 'undefined' && (window.location.hash || '#') !== nouveauHash) {
        void navigueVersFragment(nouveauHash);
      }
      return nouveauHash;
    });
  };
  return {
    get section() {
      return section;
    },
    change: <T>(cle: string, valeur: T | T[]) => {
      const nouvellesValeurs = (Array.isArray(valeur) ? valeur : valeur ? [valeur] : []).map(String);
      const valeursActuelles = filtres[cle] ?? [];
      const valeursIdentiques =
        nouvellesValeurs.length === valeursActuelles.length &&
        nouvellesValeurs.every((nouvelleValeur, index) => nouvelleValeur === valeursActuelles[index]);
      if (!valeursIdentiques) {
        filtres[cle] = nouvellesValeurs;
      }
    },
    changeSection: (nouvelleSection: string | undefined, actualise: boolean) => {
      section = nouvelleSection;
      if (actualise) actualiseInterne();
    },
    extraisTableau: <T>(cle: string): T[] => (filtres[cle] as unknown as T[]) ?? [],
    extraisValeur: <T, U = T | undefined>(cle: string, defaut?: U): T | U | undefined =>
      (filtres[cle]?.[0] as unknown as T) ?? defaut,
    actualise: actualiseInterne,
  };
};
