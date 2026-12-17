import type { DocumentAssocié } from '../etat/etatPssi.types';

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
