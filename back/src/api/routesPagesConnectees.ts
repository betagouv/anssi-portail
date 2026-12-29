import type { ConfigurationServeur } from './configurationServeur.js';

const origineDeReferencePourValidation = 'https://origine-interne.invalid';

const cheminsPagesConnectéesAvecParamètres = ['/modules/', '/mesures/'];

export const destinationAprèsConnexion = (pages: ConfigurationServeur['pages']) => {
  const cheminsPagesConnecteesStatiques = new Set([
    '/parcours-complet',
    ...pages.filter((p) => p.route === 'connectée').map((p) => p.slug),
  ]);
  return (valeur: unknown): string | undefined => {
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
};
