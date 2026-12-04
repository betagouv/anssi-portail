import type { ProfilNavigation } from '../front/lib-svelte/src/stores/profil.js';
import type { KitRelais } from './src/lib/kit-relais/kitRelais.js';

export interface ContexteMSC {
  chargeGuidesCatalogue: () => Promise<unknown[]>;
  chargeKitRelais: () => Promise<KitRelais | undefined>;
  sessionAuthentifiée: boolean;
  chargeProfilNavigation: () => Promise<ProfilNavigation | undefined>;
  observatoireActivé: boolean;
  maintenance?: { jour: string; heure: string };
  rapporteur: { erreur(erreur: unknown, message?: string): void };
  politiqueDeSécurité: string;
}
