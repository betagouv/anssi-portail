import type { ProfilNavigation } from '../front/lib-svelte/src/stores/profil.js';
import type { KitRelais } from './src/lib/kit-relais/kitRelais.js';

export interface ContexteMSC {
  annuaire: {
    departements: unknown;
    régions: unknown;
    secteurs: unknown;
    tranchesEffectifEtablissement: unknown;
    chercheOrganisations: (url: URL) => Promise<{ suggestions: unknown[] } | undefined>;
  };
  chargeGuidesCatalogue: () => Promise<unknown[]>;
  chargeKitRelais: () => Promise<KitRelais | undefined>;
  sessionAuthentifiée: boolean;
  chargeProfilNavigation: () => Promise<ProfilNavigation | undefined>;
  espaceConnectéActivé: boolean;
  observatoireActivé: boolean;
  maintenance?: { jour: string; heure: string };
  rapporteur: { erreur(erreur: unknown, message?: string): void };
  politiqueDeSécurité: string;
}
