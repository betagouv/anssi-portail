import type { ItemCyber } from '@metier/items-cyber/itemCyber.js';
import type { CodeRégion } from '@metier/referentielRegions.js';
import { traductionDuGuide } from '@metier/traductionsGuides.js';
import type { ConfigurationServeur } from '@api/configurationServeur.js';

import type { CléChargeur, DonnéesParChargeur } from '../../../../front/src/contratRendu.js';
import { guidePresentation } from '../../presentation/guides/guidePresentation.js';

export type ParamètresPage = {
  slug?: string;
  regionInitiale?: CodeRégion;
  idFinancement?: number;
  item?: ItemCyber;
};

export class PageIntrouvable extends Error {}

type Chargeurs = { [Clé in CléChargeur]: (paramètres: ParamètresPage) => Promise<DonnéesParChargeur[Clé]> };
export type DépendancesChargeurs = Pick<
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
}: DépendancesChargeurs) =>
  ({
    itemCyber: async ({ item }) => {
      if (!item) throw new Error('Item cyber manquant');
      return { item };
    },
    itemsCyber: async () => ({ itemsCyber: await entrepôtItemsCyber.tous() }),
    catalogue: async () => {
      const itemsCyber = await entrepôtItemsCyber.tous();
      const guidesAvecImages = (await entrepotGuide.tous())
        .filter((guide) => guide.estPublie())
        .map(guidePresentation(adaptateurEnvironnement));

      return {
        itemsCyber,
        guides: guidesAvecImages,
        ordreParBesoin: await entrepôtItemsCyber.ordreParBesoin(),
      };
    },
    kitRelais: async () => ({ articlePréchargé: await entrepôtArticle.kitRelais() }),
    article: async ({ slug }) => {
      if (!slug) return { résumésPréchargés: await entrepôtArticle.tousLesArticlesDeBlog() };
      const articlePréchargé = await entrepôtArticle.articleDeBlogParSlug(slug);
      if (!articlePréchargé) throw new PageIntrouvable(slug);
      return { slug, articlePréchargé };
    },
    guide: async ({ slug }) => {
      if (!slug) throw new PageIntrouvable();
      const guides = await entrepotGuide.tous();
      const guide = guides.find((g) => g.id === slug);
      if (!guide) throw new PageIntrouvable(slug);
      const traduction = traductionDuGuide(guide, guides);
      const guideInitial = guidePresentation(adaptateurEnvironnement)(guide);
      return {
        guideInitial,
        cheminTraduction: traduction ? `/guides/${traduction.id}` : undefined,
        guidesDeMemesCollections: (await guide.deMemesCollections(entrepotGuide)).map(
          guidePresentation(adaptateurEnvironnement)
        ),
      };
    },
    exigences: async () => ({ exigences: await entrepotExigence.parReferentiel('NIS2') }),
    financements: async ({ idFinancement }) => {
      if (idFinancement === undefined) return { financementsInitiaux: await entrepotFinancement.tous() };
      if (!Number.isSafeInteger(idFinancement)) throw new PageIntrouvable();
      const financementInitial = await entrepotFinancement.parId(idFinancement);
      if (!financementInitial) throw new PageIntrouvable(String(idFinancement));
      return { financementInitial };
    },
    contacts: async ({ regionInitiale }) => {
      const contactsInitiaux = {
        regionaux: await entrepôtContact.régionaux(),
        sectoriels: await entrepôtContact.sectoriels(),
        nationaux: await entrepôtContact.nationaux(),
      };
      return regionInitiale ? { contactsInitiaux, regionInitiale } : { contactsInitiaux };
    },
  }) satisfies Chargeurs;
