export type NuméroÉtape = 1 | 2 | 3 | 4 | 5;

export type ÉlémentCochable = {
  texte: string;
  coché: boolean;
  /** Ajouté par la personne qui remplit le formulaire : peut être retiré. */
  personnalisé: boolean;
};

export type NatureRôle = 'interne' | 'externe';

export type Rôle = {
  id: string;
  intitulé: string;
  titulaire: string;
  nature: NatureRôle;
  responsabilités: string;
};

type NiveauNis2 = '' | 'importante' | 'essentielle';

type Réglementations = {
  rgpd: boolean;
  nis2: NiveauNis2;
  dora: boolean;
  hds: boolean;
  référentielsÉtat: boolean;
  autre: string;
};

type Dirigeant = {
  fonction: string;
  nom: string;
  responsabilités: string;
  engagements: ÉlémentCochable[];
};

type SélectionPolitique = {
  règlesRetenues: boolean[];
  précisions: string;
};

export type PolitiquePersonnalisée = {
  id: string;
  intitulé: string;
  règles: string;
};

export type StatutDocument = '' | 'existant' | 'a-rediger' | 'en-cours' | 'a-reviser' | 'na';

export type DocumentAssocié = {
  id: string;
  intitulé: string;
  statut: StatutDocument;
  référence: string;
  lien: string;
};

export type FréquenceRévision = 'annuelle' | 'semestrielle' | 'trimestrielle';

export type DonnéesPssi = {
  organisation: {
    nom: string;
    secteurs: string[];
    réglementations: Réglementations;
  };
  périmètre: {
    entitésEtSites: string;
    activitésCritiques: string;
    exclusions: string;
  };
  gouvernance: {
    dirigeant: Dirigeant;
    rôles: Rôle[];
    pilotage: string;
  };
  objectifs: {
    stratégie: string;
    objectifs: ÉlémentCochable[];
    politiques: Record<string, SélectionPolitique>;
    politiquesPersonnalisées: PolitiquePersonnalisée[];
  };
  exigences: {
    documents: DocumentAssocié[];
    exigencesSectorielles: string;
  };
  diffusion: {
    destinataires: string;
    moyens: string;
    preuve: string;
  };
  revue: {
    fréquence: FréquenceRévision;
    responsable: string;
    événements: ÉlémentCochable[];
  };
  approbation: {
    version: string;
    date: string;
    lieu: string;
  };
};
