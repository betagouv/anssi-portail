export type ParcoursConnexion = 'cyberdepart' | 'complet' | 'generique';

export const parcoursDepuisUrlRedirection = (urlRedirection: string | null): ParcoursConnexion => {
  const pageSource = URL.parse(urlRedirection ?? '/', 'https://msc')?.pathname;
  if (pageSource === '/modules/1') return 'cyberdepart';
  if (pageSource === '/parcours-complet') return 'complet';
  return 'generique';
};
