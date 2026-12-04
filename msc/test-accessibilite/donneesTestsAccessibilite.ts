import { ConstructeurDUtilisateur } from '#tests/support/constructeurs/constructeurDUtilisateur';
import {
  financementCyberPME,
  guideDevsecops,
  guideZeroTrust,
  hectorDurant,
  jeanneDupont,
} from '#tests/support/objetsPretsALEmploi';

import { Financement } from '@metier/financement.js';
import { Correspondance, ExigenceNIS2 } from '@metier/nis2/exigence.js';

import { modulesDuParcours } from './donneesParcours.js';

const articleConseilCyber = {
  id: 'article-1',
  slug: 'proteger-sa-messagerie',
  titre: 'Protéger sa messagerie',
  description: 'Les bons réflexes pour sécuriser sa messagerie professionnelle.',
  contenu:
    '<h2 id="activer-la-double-authentification">Activer la double authentification</h2><p>Un mot de passe seul ne suffit pas toujours à protéger un compte.</p><p><a href="/campagne-de-sensibilisation">Préparer une campagne de sensibilisation</a></p>',
  tableDesMatières: [
    { profondeur: 2, texte: 'Activer la double authentification', id: 'activer-la-double-authentification' },
  ],
  dateDePublication: new Date('2026-01-15'),
};

// En production, le kit relais vient de Crisp ; le faux entrepôt en mémoire le renvoie vide.
const kitRelais = {
  titre: 'Le kit relais',
  description: 'Tout ce qu’il faut pour faire connaître MesServicesCyber autour de vous.',
  contenu:
    '<h2 id="presenter-messervicescyber">Présenter MesServicesCyber</h2><p>Des supports prêts à l’emploi pour vos présentations.</p>',
  tableDesMatières: [{ profondeur: 2, texte: 'Présenter MesServicesCyber', id: 'presenter-messervicescyber' }],
};

const mesureDuParcours = (id: string) =>
  modulesDuParcours.flatMap((module) => module.mesures).find((m) => m.id === id)!;

// Deux mesures sur les quatre de Cyberdépart : le badge est débloqué.
const utilisateurParcoursAllégé = new ConstructeurDUtilisateur()
  .avecLEmail('camille.martin@mail.com')
  .avecLePrenom('Camille')
  .avecLeNom('Martin')
  .avecLeParcours('allégé')
  .avecUneMesurePriseEnCompte(mesureDuParcours('AUTH.1'))
  .avecUneMesurePriseEnCompte(mesureDuParcours('CRISE.8'))
  .construis();

const utilisateurParcoursComplet = new ConstructeurDUtilisateur()
  .avecLEmail('louis.bernard@mail.com')
  .avecLePrenom('Louis')
  .avecLeNom('Bernard')
  .avecLeParcours('complet')
  .avecUneMesurePriseEnCompte(mesureDuParcours('AUTH.1'))
  .avecUneMesurePriseEnCompte(mesureDuParcours('RECENSEMENT.1'))
  .avecUneMesurePriseEnCompte(mesureDuParcours('RECENSEMENT.2'))
  .construis();

// Les utilisateurs de test appartiennent à une TPE (faux service de recherche d'entreprise) : le tableau de bord
// ne leur propose que les financements qui leur sont ouverts.
const financementPourTPE = new Financement({
  id: 2,
  nom: 'Pass Cyber Conseil',
  financeur: 'Région',
  typesDeFinancement: ['Accompagnement'],
  entitésÉligibles: ['TPE', 'PME'],
  périmètresGéographiques: ['France'],
  régions: ['France'],
  objectifs: 'Faire réaliser un diagnostic de cybersécurité.',
  opérationsÉligibles: 'Diagnostic et plan d’action.',
  bénéficiaires: 'TPE et PME',
  montant: 'Jusqu’à 5 000 €',
  condition: 'Avoir son siège en France',
  sources: ['Région'],
  contact: 'contact@region.fr',
});

// Prend en compte les autres mesures de Cyberdépart pendant son scénario : badge débloqué puis module terminé.
const utilisateurPriseEnCompte = new ConstructeurDUtilisateur()
  .avecLEmail('paul.roux@mail.com')
  .avecLePrenom('Paul')
  .avecLeNom('Roux')
  .avecLeParcours('allégé')
  .avecUneMesurePriseEnCompte(mesureDuParcours('AUTH.1'))
  .construis();

// La gestion des guides travaille sur les guides « de travail », distincts des guides publiés.
const guideDeTravail = guideZeroTrust();
guideDeTravail.ajouteLeDocument({ libelle: 'Télécharger le guide', nomFichier: 'anssi-guide-zero-trust.pdf' });

// Le dépôt en mémoire renvoie ces exigences quel que soit le référentiel demandé : elles portent une
// correspondance ISO pour que la comparaison ReCyF vers ISO affiche un tableau rempli.
const exigencesNis2 = [
  new ExigenceNIS2({
    reference: '10.B.5-EI/EE',
    entitesCible: ['EntiteEssentielle', 'EntiteImportante'],
    objectifSecurite:
      'Objectif de sécurité 10 : Gestion des identités et des accès des utilisateurs aux systèmes d’information',
    thematique: 'Authentification',
    contenu: 'L’entité met en œuvre une authentification à plusieurs facteurs pour les accès à distance.',
    contenuEnAnglais: 'The entity implements multi-factor authentication for remote access.',
    referentielCompare: 'ISO',
    correspondance: new Correspondance('moyen', { contenu: 'La norme ne précise pas le nombre de facteurs.' }, [
      {
        reference: '8.5',
        contenu: 'Des technologies et procédures d’authentification sécurisées doivent être mises en œuvre.',
        contenuEnAnglais: 'Secure authentication technologies and procedures shall be implemented.',
      },
    ]),
  }),
  new ExigenceNIS2({
    reference: '1.A.1-EI',
    entitesCible: ['EntiteImportante'],
    objectifSecurite: 'Objectif de sécurité 1 : Gouvernance de la sécurité des systèmes d’information',
    thematique: 'Politique de sécurité',
    contenu: 'L’entité élabore et tient à jour une politique de sécurité des systèmes d’information.',
    contenuEnAnglais: 'The entity develops and maintains an information systems security policy.',
    referentielCompare: 'ISO',
    correspondance: new Correspondance('élevé', {}, [
      {
        reference: '5.1',
        contenu: 'Une politique de sécurité de l’information doit être définie et approuvée par la direction.',
        contenuEnAnglais: 'An information security policy shall be defined and approved by management.',
      },
    ]),
  }),
];

export const donneesTestsAccessibilite = {
  guides: [guideZeroTrust(), guideDevsecops()],
  guidesDeTravail: [guideDeTravail],
  financements: [financementCyberPME, financementPourTPE],
  articles: [articleConseilCyber],
  kitRelais,
  exigencesNis2,
  // A le rôle de gestion des guides, pour accéder à toutes les pages connectées.
  utilisateurConnecte: jeanneDupont,
  // Ajoute des favoris pendant son scénario : un utilisateur à part ne change pas les autres pages testées.
  utilisateurAvecFavoris: hectorDurant,
  utilisateurDuCatalogue: new ConstructeurDUtilisateur().avecLEmail('catalogue@example.org').construis(),
  // Ont chacun un parcours, des mesures prises en compte et, pour le parcours allégé, des favoris et tous les
  // mini-tests réalisés : toutes les sections du tableau de bord s'affichent.
  utilisateurParcoursAllégé,
  utilisateurParcoursComplet,
  utilisateurPriseEnCompte,
  modulesDuParcours,
};
