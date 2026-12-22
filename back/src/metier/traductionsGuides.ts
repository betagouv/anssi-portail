import { Guide } from './guide.js';

const traductions: [français: string, anglais: string][] = [
  ['essentiels-ia-agentique', 'en-essentiels-ia-agentique'],
  ['essentiels-idor', 'en-essentiels-idor'],
  ['guide-cybersecurite-start-up-numerique', 'en-cybersecurity-guide-start-ups'],
  ['essentiels-wifi', 'en-essentiels-wifi'],
  ['essentiels-coeur-confiance', 'en-trusted-core'],
  ['essentiels-defense-profondeur', 'en-essentiels-defense-profondeur'],
  ['migration', 'en-migration'],
  ['la-cybersecurite-des-systemes-industriels', 'en-industrial-control-systems-classification-method'],
  ['mise-en-oeuvre-securisee-dun-serveur-windows', 'en-start-security-windows-servers'],
  ['architecture-securisee-de-si', 'en-information-system-security-infrastructure'],
  ['infrastructure-de-gestion-de-cles-igc', 'en-public-key-infrastructure-pki'],
  ['modele-zero-trust', 'en-zero-trust-model'],
  ['selection-dun-logiciel-libre', 'en-how-select-open-source-software'],
  [
    'cyberattaques-et-remediation-la-remediation-du-tier-0-active-directory',
    'en-cyber-attacks-and-remediation-remediation-active-directory-tier-0',
  ],
  ['cyberattaques-et-remediation-les-cles-de-decision', 'en-cyber-attacks-and-remediation-keys-decision-making'],
  ['cyberattaques-et-remediation-piloter-la-remediation', 'en-cyber-attacks-and-remediation-managing-remediation'],
  ['hygiene-numerique-des-telephones-mobiles', 'en-digital-hygiene-mobile-phones'],
  ['donnees-traitements-sensibles', 'en-sensitive-data-and-processing'],
  [
    'developper-la-confiance-dans-lia-par-une-approche-par-les-risques-cyber',
    'en-building-trust-ai-through-cyber-risk-based-approach',
  ],
  ['bases-de-donnees-relationnelles', 'en-relational-databases'],
  ['se-proteger-des-fuites-de-donnees', 'en-data-leak-prevention'],
  [
    'recommandations-pour-lhebergement-des-si-sensibles-dans-le-cloud',
    'en-recommendations-hosting-sensitive-information-systems-cloud',
  ],
  ['recommandations-de-securite-pour-un-systeme-dia-generative', 'en-security-recommendations-generative-ai-system'],
  ['denis-de-service-distribues-ddos', 'en-distributed-denial-service-ddos'],
  ['devsecops', 'en-devsecops'],
  ['virtualisation', 'en-virtualization'],
  ['mise-en-oeuvre-securisee-dun-cms', 'en-secure-implementation-cms'],
  ['sauvegarde-des-systemes-dinformation', 'en-it-backup'],
  [
    'regles-de-programmation-pour-le-developpement-securise-de-logiciels-en-langage-c',
    'en-rules-secure-c-language-software-development',
  ],
  ['fondamentaux-sauvegarde-systemes-dinformation', 'en-fundamentals-it-backup'],
  [
    'avis-de-lanssi-sur-la-migration-vers-la-cryptographie-post-quantique-0',
    'en-follow-position-paper-post-quantum-cryptography',
  ],
  [
    'anticiper-et-gerer-sa-communication-de-crise-cyber',
    'en-anticipating-and-managing-your-cyber-crisis-communication',
  ],
  [
    'crise-cyber-les-cles-dune-gestion-operationnelle-et-strategique',
    'en-crisis-cyber-origin-keys-operational-and-strategic-management',
  ],
  [
    'avis-de-lanssi-sur-la-migration-vers-la-cryptographie-post-quantique',
    'en-anssi-views-post-quantum-cryptography-transition',
  ],
  [
    'recommandations-pour-les-architectures-des-si-sensibles-ou-dr',
    'en-recommendations-architecture-sensitive-or-restricted-distribution-information-systems',
  ],
  [
    'attaques-par-rancongiciels-tous-concernes',
    'en-ransomware-attacks-all-concerned-how-prevent-them-and-respond-incident',
  ],
  ['organiser-un-exercice-de-gestion-de-crise-cyber', 'en-organising-cyber-crisis-management-exercise'],
  ['regles-de-programmation-pour-le-developpement-dapplications-securisees-en-rust', 'en-4737'],
  ['maitrise-du-risque-numerique-latout-confiance', 'en-controlling-digital-risk-trust-advantage'],
  ['la-methode-ebios-risk-manager-le-guide', 'en-ebios-risk-manager-method'],
  ['exigences-de-securite-materielles', 'en-hardware-security-requirements-x86-platforms'],
  ['bonnes-pratiques-lusage-des-professionnels-en-deplacement', 'en-best-practices-business-travellers'],
  ['recommandations-de-securite-relatives-un-systeme-gnulinux', 'en-configuration-recommendations-gnulinux-system'],
  ['cartographie-du-systeme-dinformation', 'en-mapping-information-system'],
  ['recommandations-relatives-ladministration-securisee-des-si', 'en-recommendations-secure-administration-it-systems'],
  [
    'bonnes-pratiques-pour-lacquisition-et-lexploitation-de-noms-de-domaine',
    'en-best-current-practices-acquiring-and-using-domain-names',
  ],
  ['guide-dhygiene-informatique', 'en-guideline-healthy-information-system-42-measures'],
  ['recommandations-de-securite-relatives-tls', 'en-security-recommendations-tls'],
  [
    'guide-des-bonnes-pratiques-de-securite-informatique-bord-des-navires',
    'en-best-practices-cybersecurity-board-ships',
  ],
  ['le-guide-des-bonnes-pratiques-de-configuration-de-bgp', 'en-bgp-configuration-best-practices'],
  ['recommandations-de-securite-relatives-ipsec', 'en-recommendations-securing-networks-ipsec'],
  ['usage-securise-dopenssh', 'en-openssh-secure-use-recommendations'],
  ['lhomologation-de-securite-des-systemes-dinformation', 'the-security-accreditation-guide-for-information-systems'],
  ['securisation-dune-infrastructure-vmware', 'securing-wmware-infrastructure'],
];

export const traductionDuGuide = (guide: Guide, guides: Guide[]): Guide | undefined => {
  const [indice, autreIndice] = guide.langue === 'FR' ? [0, 1] : [1, 0];
  const paire = traductions.find((traduction) => traduction[indice] === guide.id);
  return paire && guides.find((autre) => autre.id === paire[autreIndice] && autre.langue !== guide.langue);
};

export const regroupeGuidesEtTraductions = (guides: Guide[], guidesDisponibles: Guide[]) => {
  const groupes = new Map<string, { guide: Guide; traductionAnglaise?: Guide }>();
  for (const guide of guides) {
    const traduction = traductionDuGuide(guide, guidesDisponibles);
    const principal = guide.langue === 'EN' && traduction ? traduction : guide;
    const traductionAnglaise = guide.langue === 'FR' ? traduction : traduction ? guide : undefined;
    groupes.set(principal.id, { guide: principal, traductionAnglaise });
  }
  return [...groupes.values()];
};
