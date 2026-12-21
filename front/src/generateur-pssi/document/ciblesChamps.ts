import type { NuméroÉtape } from '../etat/etatPssi.types';
import { politiquesSécurité } from '../referentiels/politiques';

const ciblesFixes = {
  nomOrganisation: { id: 'nom-organisation', étape: 1 },
  entitésEtSites: { id: 'entites-et-sites', étape: 1 },
  activitésCritiques: { id: 'activites-critiques', étape: 1 },
  nomDirigeant: { id: 'dirigeant-nom', étape: 2 },
  aucunEngagement: { id: 'engagements-dirigeant-0', étape: 2 },
  pilotage: { id: 'organisation-pilotage', étape: 2 },
  stratégie: { id: 'strategie', étape: 3 },
  aucunObjectif: { id: 'objectifs-strategiques-0', étape: 3 },
  aucuneRègle: { id: `politique-${politiquesSécurité[0].id}-regle-0`, étape: 3 },
  exigencesSectorielles: { id: 'exigences-sectorielles', étape: 4 },
  destinataires: { id: 'diffusion-destinataires', étape: 5 },
  moyens: { id: 'diffusion-moyens', étape: 5 },
  preuve: { id: 'diffusion-preuve', étape: 5 },
  responsableRevue: { id: 'revue-responsable', étape: 5 },
  lieu: { id: 'approbation-lieu', étape: 5 },
  date: { id: 'approbation-date', étape: 5 },
} as const satisfies Record<string, { id: string; étape: NuméroÉtape }>;

type CibleFixe = keyof typeof ciblesFixes;

/** Élément du document qui renvoie vers un champ du formulaire quand il reste à compléter. */
export type CibleChamp = CibleFixe | `titulaireRôle:${string}`;

export type EmplacementChamp = { id: string; étape: NuméroÉtape };

const préfixeTitulaireRôle = 'titulaireRôle:';

export const cibleTitulaireRôle = (idRôle: string): CibleChamp => `${préfixeTitulaireRôle}${idRôle}`;

export const résousCible = (cible: CibleChamp): EmplacementChamp => {
  if (cible.startsWith(préfixeTitulaireRôle)) {
    return { id: `role-${cible.slice(préfixeTitulaireRôle.length)}-titulaire`, étape: 2 };
  }
  return ciblesFixes[cible as CibleFixe];
};

export const toutesLesCiblesFixes = Object.keys(ciblesFixes) as CibleFixe[];
