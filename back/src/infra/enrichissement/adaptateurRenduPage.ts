import type { ConfigurationServeur } from '@api/configurationServeur.js';

import type { ContexteRendu, DéclarationPage, RenduSvelte } from '../../../../front/src/contratRendu.js';
import { fabriqueChargeurs, type DépendancesChargeurs, type ParamètresPage } from './chargeurs.js';

export type SlugPage = DéclarationPage['slug'];

export interface AdaptateurRenduPage {
  pages: DéclarationPage[];
  rend: (slug: SlugPage, contexte: ContexteRendu, paramètres?: ParamètresPage) => Promise<string>;
}

export const fabriqueAdaptateurRenduPage = async ({
  fournisseurChemin,
  ...dépendances
}: DépendancesChargeurs & Pick<ConfigurationServeur, 'fournisseurChemin'>): Promise<AdaptateurRenduPage> => {
  const moteur: RenduSvelte = await import(fournisseurChemin.front.serveur());
  const chargeurs = fabriqueChargeurs(dépendances);
  return {
    pages: [...moteur.pages.values()],
    async rend(slug, contexte, paramètres = {}) {
      const page = moteur.pages.get(slug);
      if (!page) throw new Error('Page inconnue ' + slug);
      const données = {};
      for (const clé of page.chargeurs ?? []) {
        Object.assign(données, await chargeurs[clé](paramètres));
      }
      return moteur.rendPage(contexte, { slug, données });
    },
  };
};
