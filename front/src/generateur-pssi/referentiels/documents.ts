import type { DocumentAssocié, StatutDocument } from '../etat/etatPssi.types';

export const documentsParDéfaut: Omit<DocumentAssocié, 'id'>[] = [
  {
    intitulé: "Politique de sécurité des systèmes d'information (présent document)",
    statut: '',
    référence: '',
    lien: '',
  },
  {
    intitulé: "Charte d'utilisation des moyens informatiques",
    statut: '',
    référence: '',
    lien: '',
  },
  {
    intitulé: 'Procédure de gestion de crise cyber',
    statut: '',
    référence: '',
    lien: '',
  },
];

export const libelléStatutVide = 'Statut';

export const statutsDocument: { valeur: Exclude<StatutDocument, ''>; libellé: string }[] = [
  {
    valeur: 'existant',
    libellé: 'Existant',
  },
  {
    valeur: 'a-rediger',
    libellé: 'À rédiger',
  },
  {
    valeur: 'en-cours',
    libellé: 'En cours de rédaction',
  },
  {
    valeur: 'a-reviser',
    libellé: 'À réviser',
  },
  {
    valeur: 'na',
    libellé: 'Non applicable',
  },
];
