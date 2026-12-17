import type { Rôle } from '../etat/etatPssi.types';

export const responsabilitésDirigeantParDéfaut =
  'Responsable en dernier ressort de la sécurité numérique. Approuve la PSSI, alloue les moyens, arbitre les risques résiduels.';

export const engagementsDirigeantParDéfaut: string[] = [
  "Assurer la sécurité numérique des systèmes d'information dont il est responsable, et allouer les moyens humains, financiers et techniques nécessaires",
  "Respecter les exigences légales et réglementaires applicables à l'entité",
  'Faire vivre la PSSI : la revoir au moins une fois par an et après tout incident ou changement majeur',
  "Appliquer lui-même les règles de sécurité et s'assurer qu'elles sont connues de tous",
];

export const rôlesParDéfaut: Omit<Rôle, 'id'>[] = [
  {
    intitulé: 'Référent SSI (ou RSSI)',
    titulaire: '',
    nature: 'interne',
    responsabilités:
      'Pilote la mise en œuvre de la PSSI, suit les incidents, anime la sensibilisation, prépare la revue annuelle.',
  },
  {
    intitulé: 'Responsable informatique',
    titulaire: '',
    nature: 'interne',
    responsabilités: 'Met en œuvre les mesures techniques : sauvegardes, mises à jour, gestion des accès, supervision.',
  },
  {
    intitulé: "Prestataire d'infogérance",
    titulaire: '',
    nature: 'externe',
    responsabilités:
      "Exploite tout ou partie du système d'information selon les clauses de sécurité du contrat ; informe sans délai en cas d'incident.",
  },
  {
    intitulé: 'Référents métiers',
    titulaire: '',
    nature: 'interne',
    responsabilités: 'Identifient les activités critiques de leur périmètre, relaient les règles auprès des équipes.',
  },
  {
    intitulé: 'Collaborateurs',
    titulaire: 'Tout le personnel',
    nature: 'interne',
    responsabilités: 'Appliquent les règles de sécurité, signalent tout événement suspect.',
  },
];
