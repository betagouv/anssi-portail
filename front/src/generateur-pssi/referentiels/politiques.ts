export type PolitiqueSécuritéRéférentiel = {
  id: string;
  titre: string;
  aide: string;
  règles: string[];
};

export const politiquesSécurité: PolitiqueSécuritéRéférentiel[] = [
  {
    id: 'backup',
    titre: 'Sauvegardes et continuité',
    aide: "Que sauvegarde-t-on, à quelle fréquence, où, et comment vérifie-t-on que l'on sait restaurer ?",
    règles: [
      'Les données essentielles sont sauvegardées régulièrement et une copie est conservée hors ligne ou hors site',
      'Les restaurations sont testées au moins une fois par an',
      'Un plan de reprise minimal est défini pour les activités critiques',
    ],
  },
  {
    id: 'access',
    titre: 'Contrôle des accès physique et logique',
    aide: 'Comptes nominatifs, moindre privilège, authentification forte, accès aux locaux.',
    règles: [
      "Chaque utilisateur dispose d'un compte nominatif ; les comptes génériques et partagés sont proscrits",
      'Les droits sont attribués selon le principe du moindre privilège et revus à chaque départ ou changement de poste',
      "L'authentification multifacteur est exigée pour les accès distants, la messagerie et les comptes d'administration",
      "L'accès aux locaux techniques est restreint et tracé",
    ],
  },
  {
    id: 'accounts',
    titre: 'Gestion des comptes',
    aide: "Création, modification et suppression des comptes ; comptes d'administration ; comptes de service.",
    règles: [
      "Toute création, modification ou suppression de compte fait l'objet d'une demande validée par le responsable concerné",
      "Les comptes sont désactivés sans délai au départ d'un collaborateur ou à la fin d'une mission",
      "Les comptes d'administration sont distincts des comptes d'usage courant et réservés aux seules actions d'administration",
      'Les comptes de service et les comptes techniques sont recensés et rattachés à un responsable',
      'Une revue des comptes et des droits associés est réalisée au moins une fois par an',
    ],
  },
  {
    id: 'crypto',
    titre: 'Chiffrement',
    aide: 'Quelles données et quels échanges sont chiffrés, avec quels moyens, et qui gère les clés.',
    règles: [
      "Les données sensibles sont chiffrées lorsqu'elles sont stockées sur des équipements mobiles ou des supports amovibles",
      "Les échanges d'informations sensibles, en interne comme avec l'extérieur, utilisent des canaux chiffrés",
      "Les moyens de chiffrement utilisés s'appuient sur des algorithmes et des produits à l'état de l'art, conformes aux recommandations de l'ANSSI",
      'Les clés et secrets de chiffrement sont protégés, sauvegardés et renouvelés selon une procédure définie',
    ],
  },
  {
    id: 'maintain',
    titre: 'Maintien en condition de sécurité',
    aide: 'Mises à jour, inventaire, configuration.',
    règles: [
      'Un inventaire des équipements, logiciels et services est tenu à jour',
      'Les mises à jour de sécurité sont appliquées dans les délais fixés par le responsable informatique',
      'Les équipements et services obsolètes sont retirés ou isolés',
    ],
  },
  {
    id: 'aware',
    titre: 'Sensibilisation et formation',
    aide: 'Comment chaque collaborateur sait quoi faire et ne pas faire.',
    règles: [
      'Chaque collaborateur est sensibilisé à son arrivée puis au moins une fois par an',
      "Une charte informatique définit les règles d'usage et est signée par chaque utilisateur",
      'Des exercices (hameçonnage, gestion de crise) sont organisés périodiquement',
    ],
  },
  {
    id: 'incident',
    titre: 'Gestion des incidents',
    aide: 'Qui prévenir, quand, comment conserver les preuves, quelles déclarations obligatoires.',
    règles: [
      'Tout événement suspect est signalé sans délai au référent SSI',
      "Une procédure de gestion des incidents définit les rôles, l'escalade et la communication",
      'Les incidents significatifs sont déclarés aux autorités compétentes dans les délais réglementaires (ANSSI, CNIL, autorités sectorielles)',
      "Chaque incident fait l'objet d'un retour d'expérience",
    ],
  },
  {
    id: 'supplier',
    titre: 'Prestataires et fournisseurs',
    aide: 'Clauses de sécurité, accès distants, réversibilité.',
    règles: [
      "Les contrats comportent des clauses de sécurité, de confidentialité et de notification d'incident",
      'Les accès des prestataires sont limités au strict nécessaire, tracés et révoqués en fin de mission',
      'Le niveau de sécurité des prestataires critiques est évalué avant contractualisation puis périodiquement',
    ],
  },
  {
    id: 'enforce',
    titre: 'Application des mesures de sécurité mises en œuvre',
    aide: 'Comment vous vérifiez que les mesures décidées sont réellement appliquées et efficaces.',
    règles: [
      "L'application des mesures de sécurité est vérifiée par des contrôles réguliers (revues, audits internes ou externes)",
      'Des indicateurs de suivi sont présentés régulièrement au dirigeant exécutif',
      "Les écarts constatés font l'objet d'un plan d'action suivi jusqu'à sa clôture",
      'Toute dérogation aux règles de sécurité est justifiée, limitée dans le temps et validée par le référent SSI',
    ],
  },
];
