import type { DonnéesArticle, RésuméArticleAPI } from './article/donneesArticle.js';
import type { GuideInitial, ItemCyber, OrdreParBesoin } from './catalogue/donneesCatalogue.js';
import type { CodeRegion, ContactsInitiaux } from './contacts/donneesContacts.js';
import type { Financement } from './financements/financement.js';
import type { ExigenceNis2 } from './nis2/donneesExigences.js';

export type DonnéesParChargeur = {
  itemCyber: { item: ItemCyber };
  itemsCyber: { itemsCyber: ItemCyber[]; ordreParBesoin: OrdreParBesoin };
  guidesCatalogue: { guides: GuideInitial[] };
  article: { résumésPréchargés: RésuméArticleAPI[] } | { articlePréchargé: DonnéesArticle };
  guide: { guideInitial: GuideInitial; cheminTraduction?: string; guidesDeMemesCollections: GuideInitial[] };
  exigences: { exigences: ExigenceNis2[] };
  financements: { financementsInitiaux: Financement[] } | { financementInitial: Financement };
  contacts: { contactsInitiaux: ContactsInitiaux; regionInitiale?: CodeRegion };
};
