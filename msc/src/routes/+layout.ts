import pages from '../../pages.json';
import type { LayoutLoad } from './$types';

type Métadonnées = {
  titre?: string;
  titreHtml?: string;
  description?: string;
  image?: string;
  filAriane?: string;
  sansCadre?: boolean;
  sansMenu?: boolean;
  sansNavigation?: boolean;
  noindex?: boolean;
  modifiéLe?: string;
};

const pagesParChemin = new Map<string, Métadonnées>(Object.entries(pages));

export const load: LayoutLoad = ({ data, url }) => {
  const chemin = data.statutRendu === 503 ? '/maintenance' : url.pathname;
  return { ...data, chemin, métadonnées: pagesParChemin.get(chemin.slice(1)) };
};
