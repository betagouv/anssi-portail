import type { Article } from '../back/src/metier/blog/article.js';
import type { RésuméArticle } from '../back/src/metier/blog/resumeArticle.js';
import type { ProfilNavigation } from '../front/lib-svelte/src/stores/profil.js';
import type { KitRelais } from './src/lib/kit-relais/kitRelais.js';

export interface ContexteMSC {
  contenus: {
    contacts: (
      région?: string
    ) => Promise<{ contactsInitiaux: unknown; regionInitiale: string; seo?: Métadonnées } | undefined>;
    guide: (id: string) => Promise<{ guideInitial: unknown; seo: Métadonnées } | undefined>;
    financement: (
      id?: string
    ) => Promise<{ financementInitial?: unknown; financementsInitiaux?: unknown; seo?: Métadonnées } | undefined>;
    articles: () => Promise<RésuméArticle[]>;
    article: (slug: string) => Promise<{ articlePréchargé: Article; seo: Métadonnées } | undefined>;
  };
  annuaire: {
    departements: unknown;
    régions: unknown;
    secteurs: unknown;
    tranchesEffectifEtablissement: unknown;
    chercheOrganisations: (url: URL) => Promise<{ suggestions: unknown[] } | undefined>;
  };
  chargeExigencesNis2: () => Promise<unknown[]>;
  chargeGuidesCatalogue: () => Promise<unknown[]>;
  chargeKitRelais: () => Promise<KitRelais | undefined>;
  sessionAuthentifiée: boolean;
  chargeProfilNavigation: () => Promise<ProfilNavigation | undefined>;
  espaceConnectéActivé: boolean;
  observatoireActivé: boolean;
  maintenance?: { jour: string; heure: string };
  rapporteur: { erreur(erreur: unknown, message?: string): void };
  politiqueDeSécurité: string;
  statutRendu: number;
}

type Métadonnées = { titre: string; nom: string; description: string };
