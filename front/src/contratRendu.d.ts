import type { DonnéesArticle, RésuméArticleAPI } from './article/donneesArticle.js';
import type { GuideInitial, ItemCyber, OrdreParBesoin } from './catalogue/donneesCatalogue.js';
import type { CodeRegion, ContactsInitiaux } from './contacts/donneesContacts.js';
import type { Financement } from './financements/financement.js';
import type { ExigenceNis2 } from './nis2/donneesExigences.js';

export type DonnéesParChargeur = {
  itemCyber: { item: ItemCyber };
  itemsCyber: { itemsCyber: ItemCyber[] };
  catalogue: { itemsCyber: ItemCyber[]; guides: GuideInitial[]; ordreParBesoin: OrdreParBesoin };
  kitRelais: { articlePréchargé: DonnéesArticle };
  article: { résumésPréchargés: RésuméArticleAPI[] } | { slug: string; articlePréchargé: DonnéesArticle };
  guide: { guideInitial: GuideInitial; cheminTraduction?: string; guidesDeMemesCollections: GuideInitial[] };
  exigences: { exigences: ExigenceNis2[] };
  financements: { financementsInitiaux: Financement[] } | { financementInitial: Financement };
  contacts: { contactsInitiaux: ContactsInitiaux; regionInitiale?: CodeRegion };
};

export type CléChargeur = keyof DonnéesParChargeur;

export type DéclarationPage = {
  /** Slug pour accéder à la page */
  slug: `/${string}`;
  /**
   * Les routes publiques et connectées sont enregistrées automatiquement.
   * Express gère les routes personnalisées. Leur inclusion dans le sitemap requiert `inclureDansSitemap: true`.
   */
  route: 'publique' | 'connectée' | { type: 'personnalisée'; inclureDansSitemap?: boolean };
  /** Demande aux robots de ne pas indexer la page ni suivre ses liens. */
  noindex?: boolean;
  /** Date de dernière modification publiée dans le sitemap. */
  modifiéLe?: string;
  /** Données métier à charger avant le rendu serveur. */
  chargeurs?: CléChargeur[];
};

export type ContexteRendu = {
  location: URL;
  nonce: string;
  origineVite?: string;
  utilisateurConnecté?: boolean;
};

export type DonnéesInitiales = { slug: DéclarationPage['slug']; données: Record<string, unknown> };

export type RenduSvelte = {
  pages: Map<DéclarationPage['slug'], DéclarationPage>;
  rendPage: (contexte: ContexteRendu, état: DonnéesInitiales) => Promise<string>;
};
