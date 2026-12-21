import type { CibleChamp } from './ciblesChamps';

export type Segment =
  | { type: 'texte'; texte: string }
  | { type: 'gras'; texte: string }
  | { type: 'saut' }
  | { type: 'àCompléter'; libellé: string; cible: CibleChamp };

/** Sections du document vers lesquelles l'aperçu défile quand on change d'étape du formulaire. */
export type AncreSection = 'perimetre' | 'gouvernance' | 'objectifs' | 'exigences' | 'revue';

type BlocTitre = { type: 'titre'; niveau: 1 | 2 | 3; segments: Segment[]; ancre?: AncreSection };

type BlocParagraphe = { type: 'paragraphe'; segments: Segment[]; variante?: 'meta' };

type BlocListe = { type: 'liste'; éléments: Segment[][] };

type BlocTableau = {
  type: 'tableau';
  colonnes: string[];
  /** Une ligne est une suite de cellules, chaque cellule une suite de segments. */
  lignes: Segment[][][];
  variante?: 'cartouche';
};

type BlocSignature = { type: 'signature'; lieuEtDate: Segment[]; signataire: Segment[] };

export type BlocPssi = BlocTitre | BlocParagraphe | BlocListe | BlocTableau | BlocSignature;

export type DocumentPssi = { blocs: BlocPssi[] };
