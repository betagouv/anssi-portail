const origineDeReferencePourValidation = 'https://origine-interne.invalid';

export const routesPagesConnectéesStatiques = [
  'favoris',
  'gestion-guides',
  'campagne-de-sensibilisation',
  'ma-maturite',
  'tableau-de-bord',
  'generateur-pssi',
] as const;

const cheminsPagesConnecteesStatiques = new Set([
  ...routesPagesConnectéesStatiques.map((page) => `/${page}`),
  '/parcours-complet',
]);
const cheminsPagesConnectéesAvecParamètres = ['/modules/', '/mesures/'];

export const destinationAprèsConnexion = (valeur: unknown): string | undefined => {
  if (typeof valeur !== 'string' || !valeur.startsWith('/')) return undefined;
  const url = URL.parse(valeur, origineDeReferencePourValidation);
  if (!url || url.origin !== origineDeReferencePourValidation) return undefined;

  const chemin = url.pathname.replace(/\/$/, '');
  if (
    cheminsPagesConnecteesStatiques.has(chemin) ||
    cheminsPagesConnectéesAvecParamètres.some((préfixe) => chemin.startsWith(préfixe))
  ) {
    return url.pathname + url.search + url.hash;
  }
  return undefined;
};
