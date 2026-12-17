import type { FréquenceRévision, StatutDocument } from '../etat/etatPssi.types';
import { statutsDocument } from '../referentiels/documents';

export const titreDocument = "Politique de sécurité des systèmes d'information";

export const libelléHistoriqueCréation = 'Création du document';

export const colonnesHistorique = [
  'Version',
  'Date',
  'Nature des modifications',
  'Rédacteur',
  'Vérificateur',
  'Approbateur',
];

export const fréquencesRévision: Record<FréquenceRévision, string> = {
  annuelle: 'au moins une fois par an',
  semestrielle: 'tous les six mois',
  trimestrielle: 'chaque trimestre',
};

export const libelléStatutDocument = (statut: StatutDocument): string =>
  statut === '' ? 'À préciser' : (statutsDocument.find(({ valeur }) => valeur === statut)?.libellé ?? statut);

/**
 * Les quatre premiers engagements sont proposés par défaut : le document les formule à la troisième personne,
 * alors que le formulaire les énonce à l'infinitif. Les engagements ajoutés sont repris tels que saisis.
 */
export const formulationsEngagementsParDéfaut = {
  sécurité:
    "assurer la sécurité numérique des systèmes d'information dont il est responsable et allouer les moyens humains, financiers et techniques nécessaires",
  légal: 'respecter les exigences légales et réglementaires applicables',
  revue:
    'faire vivre la présente politique en la revoyant au moins une fois par an et après tout incident ou changement majeur',
  exemple: "appliquer lui-même les règles de sécurité et s'assurer qu'elles sont connues de tous",
} as const;

export const clésEngagementsParDéfaut = ['sécurité', 'légal', 'revue', 'exemple'] as const;

/** Position, dans la liste des engagements, de celui qui porte le cadre légal. */
export const positionEngagementLégal = 1;

export const minusculePremièreLettre = (texte: string): string => texte.charAt(0).toLowerCase() + texte.slice(1);

export const formatteDate = (date: string): string => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR');
};
