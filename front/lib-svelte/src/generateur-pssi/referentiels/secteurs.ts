export const libellésSecteursActivitéNis2: string[] = [
  'Énergie',
  'Transports',
  'Banque',
  'Infrastructures des marchés financiers',
  'Santé',
  'Eau potable',
  'Eaux usées',
  'Infrastructures numériques',
  'Gestion des services TIC',
  'Administration publique',
  'Espace',
  "Services postaux et d'expédition",
  'Gestion des déchets',
  'Produits chimiques',
  'Production et distribution de denrées alimentaires',
  'Fabrication (dispositifs médicaux, électronique, machines, véhicules…)',
  'Fournisseurs numériques (places de marché, moteurs de recherche, réseaux sociaux)',
  'Recherche',
  'Autre secteur',
];

export const pistesParSecteur: Record<string, string> = {
  Santé:
    'Référentiel HDS, PGSSI-S, obligations de signalement des incidents graves (portail de signalement), continuité des soins.',
  'Administration publique':
    "Référentiel Général de Sécurité (RGS), doctrine de l'État, SecNumCloud pour l'hébergement de données sensibles, Loi de programmation militaire si OIV.",
  Banque: 'Règlement DORA (résilience opérationnelle numérique), exigences ACPR, tests de résilience.',
  'Infrastructures des marchés financiers': 'Règlement DORA, exigences AMF/ACPR.',
  Énergie: "Continuité d'alimentation, sûreté des systèmes industriels (OT), obligations OIV/OSE le cas échéant.",
  Transports:
    'Sûreté des systèmes embarqués et de signalisation, continuité de service, exigences des autorités de tutelle.',
  'Eau potable': 'Sécurité des automates et de la télégestion, continuité de la distribution, qualité sanitaire.',
  'Eaux usées': 'Sécurité des automates et de la télégestion, continuité du traitement.',
  'Infrastructures numériques':
    'Disponibilité des services, gestion des incidents clients, exigences ARCEP le cas échéant.',
  'Gestion des services TIC':
    "Sécurité de la chaîne d'approvisionnement, accès distants aux clients, clauses contractuelles.",
  Espace: 'Protection des systèmes au sol et des liaisons, exigences des agences et autorités.',
  'Fabrication (dispositifs médicaux, électronique, machines, véhicules…)':
    'Sécurité des systèmes industriels (OT), protection de la propriété intellectuelle, exigences clients (TISAX, IEC 62443).',
  'Produits chimiques': 'Sûreté des installations (Seveso), sécurité des automates, gestion des accès aux sites.',
  'Production et distribution de denrées alimentaires':
    'Traçabilité, continuité de la chaîne du froid, sécurité des automates.',
  'Fournisseurs numériques (places de marché, moteurs de recherche, réseaux sociaux)':
    'Protection des données des utilisateurs, disponibilité du service, gestion des abus.',
  Recherche:
    'Protection du potentiel scientifique et technique (PPST), accès aux données de recherche, collaborations internationales.',
  "Services postaux et d'expédition": 'Continuité des flux, sécurité des systèmes de tri et de suivi.',
  'Gestion des déchets': 'Continuité de la collecte et du traitement, sécurité des automates.',
};

export const pisteParDéfaut = 'décrivez les exigences propres à ce secteur.';
