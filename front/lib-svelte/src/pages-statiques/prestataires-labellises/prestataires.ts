type Prestataire = {
  name: string;
  url: string;
  description: string;
  domaine: string;
};

export const prestataires: Prestataire[] = [
  {
    name: 'Assistance et conseil en sécurité des systèmes d’information (PACS)',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/solutions-en-cours-de-qualification/pacs/',
    description:
      'Les prestataires d’assistance et de conseil en sécurité des systèmes d’information (PACS) accompagnent un commanditaire dans la démarche de sécurisation de son système d’information et de son maintien en condition de sécurité.',
    domaine: 'cyber.gouv.fr',
  },
  {
    name: 'Réponse aux incidents de sécurité (PRIS)',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/solutions-en-cours-de-qualification/pris/',
    description:
      "Les prestataires de réponse aux incidents de sécurité (PRIS) interviennent, lorsqu'un incident de sécurité d'origine cyber est suspecté ou avéré, pour qualifier l'incident, et le cas échéant identifier le mode opératoire de l'attaquant et ses objectifs, déterminer le périmètre de la compromission, aider le commanditaire à évaluer les risques et les impacts associés et enfin préconiser des mesures de remédiation.",
    domaine: 'cyber.gouv.fr',
  },
  {
    name: 'Détection des incidents de sécurité (PDIS)',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/solutions-en-cours-de-qualification/pdis/',
    description:
      "Les prestataires de détection des incidents de sécurité (PDIS) supervisent en temps réel les activités au sein d'un système d'information pour détecter toute activité anormale ou potentiellement malveillante.",
    domaine: 'cyber.gouv.fr',
  },
  {
    name: 'Expert cyber',
    url: 'https://www.cybermalveillance.gouv.fr/tous-nos-contenus/label-expertcyber/decouvrir-le-label-expertcyber',
    description:
      'Le label ExpertCyber permet de reconnaître l’expertise des prestataires en cyber&shy;sécurité assurant des prestations de sécurisation, de maintenance et d’assistance en cas d’incident.',
    domaine: 'cybermalveillance.gouv.fr',
  },
  {
    name: 'Prestataires de services d’informatique en nuage (SecNumCloud)',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/solutions-en-cours-de-qualification/prestataires-secnumcloud/',
    description:
      'Les services d’informatique en nuage («&nbsp;cloud computing&nbsp;») permettent l’accès via un réseau à des ressources informatiques pouvant être partagées et attribuées à la demande.',
    domaine: 'cyber.gouv.fr',
  },
  {
    name: "Audit de la sécurité des systèmes d'information (PASSI)",
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/decouvrir-les-solutions-certifiees-qualifiees/',
    description:
      "Les prestataires d'audit de la sécurité des systèmes d'information (PASSI) évaluent de manière impartiale et objective qu'un système d'information satisfait aux critères d'audit sélectionnés par le commanditaire.",
    domaine: 'cyber.gouv.fr',
  },
  {
    name: 'Prestataires de services de confiance numériques',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/decouvrir-les-solutions-certifiees-qualifiees/',
    description:
      'Les prestataires de confiance numérique qualifiés par l’ANSSI offrent des services certifiés en cyber&shy;sécurité et confiance numérique, conformes aux exigences nationales. Leur qualification atteste d’un haut niveau d’expertise, de fiabilité et de conformité, garantissant aux organisations des prestations sécurisées et reconnues par l’État',
    domaine: 'cyber.gouv.fr',
  },
  {
    name: 'Produits qualifiés',
    url: 'https://cyber.gouv.fr/offre-de-service/solutions-certifiees-et-qualifiees/services-de-securite-evalue/',
    description:
      'Les produits et services qualifiés par l’ANSSI (solutions de sécurité, cloud, équipements, etc.) répondent à des critères stricts de robustesse et de confiance. Cette qualification garantit aux organisations qu’ils sont évalués, fiables et adaptés aux besoins de sécurité nationale et des secteurs sensibles.',
    domaine: 'cyber.gouv.fr',
  },
];
