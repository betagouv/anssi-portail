export type EtatSante = 'ok' | 'ko';

export type SanteDocumentGuide = {
  nom: string;
  etat: EtatSante;
};
type TailleImage = '588' | 'origine';

type SanteImagesGuide = Record<TailleImage, EtatSante>;

export type SanteGuide = {
  images: SanteImagesGuide;
  id: string;
  documents: SanteDocumentGuide[];
};

export type SanteGuides = {
  guidesAvecProbleme: SanteGuide[];
  guidesEnBonneSante: SanteGuide[];
};
