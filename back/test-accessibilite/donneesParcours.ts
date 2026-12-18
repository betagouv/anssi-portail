// Modules et mesures du parcours de sécurisation pour les tests d'accessibilité, repris du référentiel de
// production (migrations des mesures, de leur réorganisation 20260826151019 et des tutoriels) en n'en gardant
// qu'un échantillon représentatif : mesures avec ou sans phrase d'accroche, action facile, liens, plusieurs
// exigences NIS 2, boîte à outils personnalisée ou générique (procédures).
import { Mesure, type LienPourAllerPlusLoin, type Procédure, type Risque } from '@metier/mesure.js';
import { Module } from '@metier/module.js';
import { ExigenceNIS2 } from '@metier/nis2/exigence.js';

type DonnéesExigence = { reference: string; objectifSecurite: string; thematique: string; contenu: string };

type DonnéesMesure = {
  id: string;
  ordre: number;
  titre: string;
  phraseAccroche?: string;
  explications: string;
  actionPrioritaire?: string;
  actionFacileAFaire?: string;
  risques: Risque[];
  liens?: LienPourAllerPlusLoin[];
  exigences: DonnéesExigence[];
  procédures?: Procédure[];
};

const ajouteLesMesures = (module: Module, mesures: DonnéesMesure[]) => {
  module.mesures = mesures.map(
    (mesure) =>
      new Mesure(
        mesure.id,
        mesure.titre,
        mesure.phraseAccroche ?? '',
        mesure.explications,
        mesure.actionPrioritaire ?? '',
        mesure.actionFacileAFaire ?? '',
        mesure.ordre,
        mesure.risques,
        mesure.liens ?? [],
        mesure.exigences.map(
          (exigence) =>
            new ExigenceNIS2({
              ...exigence,
              entitesCible: ['EntiteEssentielle', 'EntiteImportante'],
              contenuEnAnglais: '',
            })
        ),
        module.id,
        module.nom,
        mesure.procédures ?? []
      )
  );
  return module;
};

const objectifAuthentification = {
  objectifSecurite:
    'Objectif de sécurité 10: Gestion des identités et des accès des utilisateurs aux systèmes d’information',
  thematique: 'Authentification',
};

const moduleCyberdépart = ajouteLesMesures(
  new Module(
    1,
    'Prendre son cyberdépart',
    "Le socle de départ de la sécurisation d'une organisation : les mesures les plus accessibles et les plus rentables, peu coûteuses et rapides à déployer, à mettre en place avant toute protection avancée."
  ),
  [
    {
      id: 'AUTH.1',
      ordre: 30,
      titre: 'Modifiez les mots de passe par défaut des équipements et logiciels avant de les utiliser',
      phraseAccroche: 'Changez vos serrures avant d’emménager 🚪',
      explications:
        '<p>Avant d’utiliser un nouvel équipement ou logiciel, remplacez toujours les mots de passe et identifiants configurés par défaut par les fournisseurs.</p>',
      actionPrioritaire:
        '<p>Vérifier et modifier les mots de passe par défaut en priorité sur :</p><ul><li>les équipements de sécurité (ex. pare-feu),</li><li>les logiciels exposés sur internet,</li><li>les équipements réseaux (ex. box internet).</li></ul>',
      risques: [
        {
          libelle: "Prise de contrôle d'un appareil connecté",
          description:
            "un pirate prend la main sur votre box internet en utilisant le mot de passe d'origine du fabricant.",
        },
      ],
      exigences: [{ ...objectifAuthentification, reference: '10.B.2-EI/EE', contenu: 'Les mots de passe par défaut…' }],
    },
    {
      id: 'CRISE.8',
      ordre: 40,
      titre: 'Imprimer la liste des personnes et leurs coordonnées à contacter en cas de cyberattaque',
      phraseAccroche: 'Sachez qui appeler quand plus rien ne répond 🚨',
      explications:
        '<p>En cas de cyberattaque, vos outils habituels peuvent ne plus fonctionner. Préparez une liste imprimée des personnes à contacter rapidement.</p>',
      actionFacileAFaire: '<p>Bonne nouvelle : un simple document imprimé glissé dans un classeur suffit.</p>',
      risques: [
        {
          libelle: "Perte de temps précieux au démarrage d'une crise",
          description: "vous cherchez dans l'urgence qui appeler, vous fouillez d'anciens emails.",
        },
      ],
      exigences: [
        {
          reference: '14.2-EI/EE',
          objectifSecurite: 'Objectif de sécurité 14: Gestion des crises',
          thematique: 'Gestion de crise',
          contenu: 'Les coordonnées des parties prenantes…',
        },
      ],
    },
    {
      id: 'RECENSEMENT.1',
      ordre: 60,
      titre: 'Lister les activités et les systèmes à protéger en priorité',
      phraseAccroche: 'Identifiez ce qui compte vraiment 🛡️',
      explications:
        '<p>Faites la liste des activités à protéger en priorité de votre organisation. Pour chacune, indiquez la personne responsable et les outils nécessaires à son fonctionnement.</p>',
      actionPrioritaire:
        "<p>Lister sur une feuille les 3 à 5 activités sans lesquelles l'organisation s'arrête. Voici un exemple d'activités prioritaires classées :</p><ol><li>Production et données techniques de production</li><li>Paie des salariés et données bancaires associées</li><li>Facturation et données clients</li></ol>",
      risques: [
        {
          libelle: "Oubli d'un équipement lors de la mise en place des protections",
          description: 'par exemple un vieux serveur oublié des sauvegardes ou de l’antivirus.',
        },
      ],
      exigences: [
        {
          reference: '1.1-EI/EE',
          objectifSecurite: 'Objectif de sécurité 1: Recensement des systèmes d’information',
          thematique: 'Cartographie',
          contenu: 'L’entité recense ses activités…',
        },
      ],
    },
    {
      id: 'AUTH.4',
      ordre: 90,
      titre: "Utiliser des mots de passe robustes et renforcer l'accès aux comptes sensibles",
      phraseAccroche: "Blindez l'entrée de vos comptes 🗝️",
      explications:
        "<p>Utiliser des mots de passe suffisamment longs et difficiles à deviner pour protéger tous les comptes de l'organisation.</p><p>Sur les comptes les plus importants, le mot de passe gagne à ne pas rester la seule barrière.</p>",
      actionPrioritaire:
        "<p>Installer un gestionnaire de mots de passe et l'utiliser pour générer des mots de passe robustes — en priorité la messagerie et les accès administrateur.</p>",
      actionFacileAFaire:
        '<p><em>Bonne nouvelle</em> : dans la plupart des suites collaboratives, la vérification en deux étapes est déjà incluse.</p>',
      risques: [
        {
          libelle: 'Mot de passe deviné',
          description: 'un mot de passe trop court ou trop simple peut être trouvé en quelques secondes.',
        },
        {
          libelle: "Réutilisation d'un mot de passe déjà piraté ailleurs",
          description: "la compromission d'un seul site donne accès à tous vos autres comptes.",
        },
      ],
      liens: [
        {
          libelle: 'Guide ANSSI — Recommandations relatives à l’authentification multifacteur et aux mots de passe',
          url: 'https://cyber.gouv.fr/publications/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe',
        },
      ],
      exigences: [
        { ...objectifAuthentification, reference: '10.B.5-EI/EE', contenu: 'Les facteurs d’authentification…' },
        {
          reference: '11.A.3-EI/EE',
          objectifSecurite: 'Objectif de sécurité 11: Administration des systèmes d’information',
          thematique: 'Comptes d’administration',
          contenu: 'Les comptes d’administration…',
        },
      ],
      procédures: [
        {
          titre: 'Concevoir des mots de passe robustes (TPE/PME)',
          description:
            "⚠️ Cette mesure s'applique à tous les mots de passe et secrets : utilisateurs, administrateurs, comptes de service, accès partagés, etc.",
          étapes: [
            '<strong>Construire un mot de passe robuste</strong><br>Privilégiez la longueur à la complexité.<br><a class="fr-link lien-contenu fr-link--neutral" href="https://www.cnil.fr/fr/generer-un-mot-de-passe-solide">Générer un mot de passe solide (CNIL)</a>',
            '<strong>Utiliser un gestionnaire de mots de passe</strong><br>Un gestionnaire génère, stocke et remplit automatiquement vos identifiants.',
          ],
          lienPourAllerPlusLoin: {
            libelle: 'Guide ANSSI Authentification multifacteur et mots de passe',
            url: 'https://cyber.gouv.fr/publications/recommandations-relatives-lauthentification-multifacteur-et-aux-mots-de-passe',
          },
        },
        {
          titre: 'Renforcer l’accès aux comptes sensibles',
          étapes: [
            'Identifier les comptes critiques : messagerie, accès d’administration, accès distants.',
            'Activer la vérification en deux étapes lorsqu’elle est disponible.',
          ],
        },
      ],
    },
  ]
);

const moduleMaîtrise = ajouteLesMesures(
  new Module(
    2,
    'Garder la maîtrise de son environnement numérique',
    "Toujours savoir ce que l'on doit protéger : identifier ses outils informatiques essentiels, connaître les prestataires connectés et encadrer leurs usages. Cette visibilité permet de prévenir les incidents."
  ),
  [
    {
      id: 'RECENSEMENT.2',
      ordre: 2010,
      titre: 'Identifier les systèmes non exposés aux risques',
      explications:
        "<p>Tous les systèmes d'information de votre entité ne se valent pas. Pour chaque système, on regarde trois choses :</p><ul><li>une interruption affecterait-elle vos activités ? (disponibilité)</li><li>des informations sensibles pourraient-elles être divulguées ? (confidentialité)</li><li>des informations pourraient-elles être altérées ? (intégrité)</li></ul>",
      actionPrioritaire: '<p>Pour chaque système déjà listé, se poser ces 3 questions et noter les réponses.</p>',
      risques: [
        {
          libelle: 'Efforts mal répartis',
          description: 'vous protégez autant un système sans enjeu que vos systèmes vitaux.',
        },
      ],
      exigences: [
        {
          reference: '1.2-EI/EE',
          objectifSecurite: 'Objectif de sécurité 1: Recensement des systèmes d’information',
          thematique: 'Cartographie',
          contenu: 'L’entité identifie les systèmes…',
        },
      ],
    },
  ]
);

const moduleIncidents = ajouteLesMesures(
  new Module(
    6,
    'Faire face aux incidents et aux crises',
    "Réagir efficacement quand un problème informatique survient : s'y être préparé, disposer de solutions de secours, s'être entraîné. On évite que la crise s'éternise et que les conséquences s'alourdissent."
  ),
  [
    {
      id: 'INCIDENT.3',
      ordre: 6010,
      titre:
        "Mettre en œuvre des mécanismes permettant d’analyser et de qualifier les événements de sécurité ainsi que d'identifier d'éventuels incidents",
      explications:
        "<p>Vos outils de sécurité génèrent en permanence des alertes. Un événement de sécurité ne devient un incident qu'après analyse.</p>",
      actionPrioritaire:
        '<p>Désigner une personne responsable de la qualification des événements. Définir une grille simple et la documenter.</p>',
      risques: [
        {
          libelle: 'Alertes non triées',
          description: 'les alertes remontent en masse, mais personne ne les analyse.',
        },
      ],
      exigences: [
        {
          reference: '12.3-EI/EE',
          objectifSecurite: 'Objectif de sécurité 12: Détection des incidents de sécurité',
          thematique: 'Détection',
          contenu: 'L’entité analyse les événements…',
        },
      ],
      procédures: [
        {
          titre: 'Analyse et qualification des événements',
          étapes: [
            "<strong>Recenser les sources d'événements de sécurité :</strong><ul><li>alertes des outils techniques ;</li><li>signalements des utilisateurs.</li></ul>",
            'Centraliser la collecte dans un journal ou un outil simple ; même un tableur peut suffire au démarrage.',
          ],
          note: 'Pour les structures plus matures : prestation PDIS qualifiée ANSSI.',
        },
      ],
    },
  ]
);

export const modulesDuParcours = [moduleCyberdépart, moduleMaîtrise, moduleIncidents];
