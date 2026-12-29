import type { ConfigurationServeur } from '@api/configurationServeur.js';

import type { DonnéesParChargeur } from '../../../../front/lib-svelte/src/donneesChargeurs.js';
import { guidePresentation } from '../../presentation/guides/guidePresentation.js';
import { RésolveurDePage } from './resolveurDePage.js';

type Chargeurs = {
  [Clé in keyof DonnéesParChargeur]: (...args: ParamètresChargeur<Clé>) => Promise<DonnéesParChargeur[Clé] | undefined>;
};

type ParamètresChargeur<Clé> = Clé extends 'itemsCyber' | 'guidesCatalogue' | 'exigences' ? [] : [route: string];

type DépendancesChargeurs = Pick<
  ConfigurationServeur,
  | 'adaptateurEnvironnement'
  | 'entrepotGuide'
  | 'entrepotExigence'
  | 'entrepotFinancement'
  | 'entrepôtArticle'
  | 'entrepôtContact'
  | 'entrepôtItemsCyber'
>;

export const fabriqueChargeurs = ({
  adaptateurEnvironnement,
  entrepotGuide,
  entrepotExigence,
  entrepotFinancement,
  entrepôtArticle,
  entrepôtContact,
  entrepôtItemsCyber,
}: DépendancesChargeurs) => {
  const résolveur = new RésolveurDePage(entrepotGuide, entrepotFinancement, entrepôtArticle, entrepôtItemsCyber);
  return {
    itemsCyber: async () => ({
      itemsCyber: await entrepôtItemsCyber.tous(),
      ordreParBesoin: await entrepôtItemsCyber.ordreParBesoin(),
    }),
    guidesCatalogue: async () => {
      const guides = await entrepotGuide.tous();
      return {
        guides: guides.filter((guide) => guide.estPublie()).map(guidePresentation(adaptateurEnvironnement)),
      };
    },
    guide: async (routeDemandée: string) => {
      const guideTrouvé = await résolveur.guide(routeDemandée);
      if (!guideTrouvé) {
        return;
      }

      const { guide, traduction, guidesDeMemesCollections } = guideTrouvé;
      const guideInitial = guidePresentation(adaptateurEnvironnement)(guide);
      return {
        guideInitial,
        cheminTraduction: traduction ? `/guides/${traduction.id}` : undefined,
        guidesDeMemesCollections: guidesDeMemesCollections.map(guidePresentation(adaptateurEnvironnement)),
      };
    },
    exigences: async () => {
      return { exigences: await entrepotExigence.parReferentiel('NIS2') };
    },
    financements: async (routeDemandée: string) => {
      if (routeDemandée === '/financements') {
        const financementsInitiaux = await entrepotFinancement.tous();
        return { financementsInitiaux };
      }

      const financementInitial = await résolveur.financement(routeDemandée);
      if (financementInitial) {
        return { financementInitial };
      }
    },
    contacts: async (routeDemandée: string) => {
      if (!routeDemandée.match(/\/contacts(\/[^/]*)?\/?$/)) {
        return;
      }

      const contactsInitiaux = {
        regionaux: await entrepôtContact.régionaux(),
        sectoriels: await entrepôtContact.sectoriels(),
        nationaux: await entrepôtContact.nationaux(),
      };
      const codeRegion = résolveur.codeRegionContact(routeDemandée);
      return codeRegion ? { contactsInitiaux, regionInitiale: codeRegion } : { contactsInitiaux };
    },
    article: async (routeDemandée: string) => {
      if (routeDemandée === '/conseils-cyber') {
        const résumésPréchargés = await entrepôtArticle.tousLesArticlesDeBlog();
        return { résumésPréchargés };
      }

      const articlePréchargé = await résolveur.article(routeDemandée);
      if (articlePréchargé) {
        return { articlePréchargé };
      }
    },
    itemCyber: async (routeDemandée: string) => {
      const item = await résolveur.itemsCyber(routeDemandée);
      if (!item) return;

      return { item };
    },
  } satisfies Chargeurs;
};
