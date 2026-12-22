import { FacteurAggravant, Secteur, TypeOrganisation } from '@metier/mini-tests/exposition/exposition.js';
import { ReponsesTestMaturite } from '@metier/mini-tests/maturite-cyber/resultatTestMaturite.js';
import { ReponsesEtResultatAvecAnalyse } from '@metier/nis2-simulateur/questionnaire/calculEligibilite.js';
import { NiveauDeSatisfaction } from '@metier/niveauDeSatisfaction.js';
import { MotifChangementParcours, Parcours } from '@metier/parcours.js';
import { CodeRégion } from '@metier/referentielRegions.js';
import { CodeSecteur } from '@metier/referentielSecteurs.js';
import { CodeTrancheEffectif } from '@metier/referentielTranchesEffectifEtablissement.js';
import { Suivi } from '@metier/suivi.js';
import { AvisMesureDonne } from '@bus/evenements/avisMesureDonne.js';
import { AvisParcoursDonné } from '@bus/evenements/avisParcoursDonne.js';
import { MesureConsultee } from '@bus/evenements/mesureConsultee.js';
import { MesurePriseEnCompte } from '@bus/evenements/mesurePriseEnCompte.js';
import { ModuleTermine } from '@bus/evenements/moduleTermine.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';
import { RetourArticleDonné } from '@bus/evenements/retourArticleDonne.js';
import { RetourOutilDonné } from '@bus/evenements/retourOutilDonne.js';
import { SimulationRéflexesCyberRéponseSoumise } from '@bus/evenements/simulationReflexesCyberReponseSoumise.js';
import { SimulationRéflexesCyberTerminé } from '@bus/evenements/simulationReflexesCyberTermine.js';
import { TestHameçonnageRéponseSoumise } from '@bus/evenements/testHameconnageReponseSoumise.js';
import { TestHameçonnageTerminé } from '@bus/evenements/testHameconnageTermine.js';

export type DonneesEvenement =
  | DonneesEvenementNouvelUtilisateur
  | DonneesEvenementProprieteTestRevendiquee
  | DonneesEvenementTestRealise
  | DonneesEvenementTestExpositionRealise
  | DonneesEvenementMiseAJourFavorisUtilisateur
  | DonneesEvenementRetourExperienceDonne
  | DonneesEvenementAvisUtilisateurDonne
  | DonneesEvenementUtilisateurConnecte
  | DonneesSimulationNis2Terminee
  | DonneesMesureConsultee
  | DonneesAvisMesureDonne
  | DonnéesAvisParcoursDonné
  | DonneesMesurePriseEnCompte
  | DonneesModuleTerminé
  | DonnéesBadgeCyberdépartDébloqué
  | DonnéesParcoursRejoint
  | DonnéesParcoursChangé
  | DonnéesParcoursAllégéTerminé
  | DonnéesParcoursCompletTerminé
  | DonnéesRetourTestMaturité
  | DonnéesRetourTestVraiFaux
  | DonnéesRetourTestExposition
  | DonneesQuestionnaireVraiFauxReponseSoumise
  | DonneesQuestionnaireVraiFauxTerminé
  | DonneesSimulationRéflexesCyberReponseSoumise
  | DonneesSimulationRéflexesCyberTermine
  | DonneesTestHameçonnageRéponseSoumise
  | DonneesTestHameçonnageTerminé
  | DonnéesRetourTestReflexesCyber
  | DonnéesRetourTestHameconnage
  | DonnéesRetourArticle
  | DonneesOutilTéléchargé
  | DonnéesRetourOutil
  | DonnéesCampagneDeSensibilisationTéléchargée
  | DonnéesPssiTéléchargée;

type Evenement<Type extends string, Donnees extends object> = {
  donnees: Donnees;
  type: Type;
  date: Temporal.Instant;
};

type DonneesEvenementNouvelUtilisateur = Evenement<
  'NOUVEL_UTILISATEUR_INSCRIT',
  { idUtilisateur: string; suivi?: { campagne?: string; parcoursDestination?: string; source?: string } }
>;

type DonneesEvenementMiseAJourFavorisUtilisateur = Evenement<
  'MISE_A_JOUR_FAVORIS_UTILISATEUR',
  {
    idUtilisateur: string;
    listeIdFavoris: string[];
  }
>;

type DonneesEvenementProprieteTestRevendiquee = Evenement<
  'PROPRIETE_TEST_REVENDIQUEE',
  {
    idUtilisateur: string;
    idResultatTest: string;
  }
>;

type DonneesEvenementTestRealise = Evenement<
  'TEST_REALISE',
  {
    region: CodeRégion | undefined;
    secteur: CodeSecteur | undefined;
    tailleOrganisation: CodeTrancheEffectif | undefined;
    reponses: ReponsesTestMaturite;
    codeSessionGroupe?: string;
    idResultatTest: string;
  }
>;

type DonneesEvenementTestExpositionRealise = Evenement<
  'TEST_EXPOSITION_REALISE',
  {
    typeOrganisation: TypeOrganisation;
    secteur?: Secteur;
    facteursAggravant: FacteurAggravant[];
    idResultatTest: string;
    idUtilisateur?: string;
    codeRegion?: CodeRégion;
    codeSecteur?: CodeSecteur;
    codeTrancheEffectif?: CodeTrancheEffectif;
  }
>;

type DonneesEvenementRetourExperienceDonne = Evenement<
  'RETOUR_EXPERIENCE_DONNE',
  {
    raison: string;
    idUtilisateur: string | undefined;
  }
>;

type DonneesEvenementAvisUtilisateurDonne = Evenement<
  'AVIS_UTILISATEUR_DONNE',
  {
    niveauDeSatisfaction: NiveauDeSatisfaction;
    idUtilisateur: string | undefined;
  }
>;

type DonneesEvenementUtilisateurConnecte = Evenement<
  'UTILISATEUR_CONNECTE',
  { idUtilisateur: string; connexionAvecMFA: boolean }
>;

type DonneesSimulationNis2Terminee = Evenement<'SIMULATION_NIS2_TERMINEE', ReponsesEtResultatAvecAnalyse>;

type DonneesMesureConsultee = Evenement<'MESURE_CONSULTEE', Omit<MesureConsultee, 'email'> & { idUtilisateur: string }>;

type DonneesAvisMesureDonne = Evenement<'AVIS_MESURE_DONNE', Omit<AvisMesureDonne, 'commentaire'>>;

type DonnéesAvisParcoursDonné = Evenement<
  'AVIS_PARCOURS_DONNE',
  Omit<AvisParcoursDonné, 'emailDeContact'> & { idUtilisateur: string | undefined }
>;

type DonneesMesurePriseEnCompte = Evenement<
  'MESURE_PRISE_EN_COMPTE',
  Omit<MesurePriseEnCompte, 'email'> & { idUtilisateur: string }
>;

type DonneesModuleTerminé = Evenement<'MODULE_TERMINE', Omit<ModuleTermine, 'email'> & { idUtilisateur: string }>;

type DonnéesBadgeCyberdépartDébloqué = Evenement<
  'BADGE_CYBERDEPART_DEBLOQUE',
  { idUtilisateur: string; nombreMesuresActuel: number; nombreMesuresTotal: number }
>;

type DonnéesParcoursRejoint = Evenement<
  'PARCOURS_REJOINT',
  { idUtilisateur: string; parcours: Parcours; motif: MotifChangementParcours; suivi?: Suivi }
>;

type DonnéesParcoursChangé = Evenement<
  'PARCOURS_CHANGÉ',
  {
    idUtilisateur: string;
    parcoursPrécédent: Parcours;
    parcours: Parcours;
    motif: MotifChangementParcours;
    suivi?: Suivi;
  }
>;

type DonnéesParcoursAllégéTerminé = Evenement<'PARCOURS_ALLÉGÉ_TERMINÉ', { idUtilisateur: string }>;
type DonnéesParcoursCompletTerminé = Evenement<'PARCOURS_COMPLET_TERMINÉ', { idUtilisateur: string }>;
type DonnéesRetourTestMaturité = Evenement<'RETOUR_TEST_MATURITE_DONNE', { retour: string; commentaire?: string }>;
type DonnéesRetourTestVraiFaux = Evenement<'RETOUR_TEST_VRAI_FAUX_DONNÉ', { retour: string; commentaire?: string }>;
type DonnéesRetourTestExposition = Evenement<'RETOUR_TEST_EXPOSITION_DONNÉ', { retour: string; commentaire?: string }>;
type DonnéesRetourTestReflexesCyber = Evenement<
  'RETOUR_TEST_REFLEXES_CYBER_DONNÉ',
  { retour: string; commentaire?: string }
>;
type DonnéesRetourTestHameconnage = Evenement<
  'RETOUR_TEST_HAMECONNAGE_DONNÉ',
  { retour: string; commentaire?: string }
>;
type DonnéesRetourArticle = Evenement<'RETOUR_ARTICLE_DONNE', RetourArticleDonné>;

type DonneesQuestionnaireVraiFauxReponseSoumise = Evenement<
  'QUESTIONNAIRE_VRAI_FAUX_REPONSE_SOUMISE',
  {
    idCorrélation: string;
    idQuestion: string;
    réponseCorrecte: boolean;
    idUtilisateur?: string;
    codeRegion?: CodeRégion;
    codeSecteur?: CodeSecteur;
    codeTrancheEffectif?: CodeTrancheEffectif;
  }
>;

type DonneesQuestionnaireVraiFauxTerminé = Evenement<
  'QUESTIONNAIRE_VRAI_FAUX_TERMINE',
  {
    idCorrélation: string;
    idResultatTest: string;
    idUtilisateur?: string;
    codeRegion?: CodeRégion;
    codeSecteur?: CodeSecteur;
    codeTrancheEffectif?: CodeTrancheEffectif;
  }
>;

type DonneesSimulationRéflexesCyberReponseSoumise = Evenement<
  'SIMULATION_REFLEXES_CYBER_REPONSE_SOUMISE',
  Omit<SimulationRéflexesCyberRéponseSoumise, 'email'> & { idUtilisateur?: string }
>;

type DonneesSimulationRéflexesCyberTermine = Evenement<
  'SIMULATION_REFLEXES_CYBER_TERMINEE',
  Omit<SimulationRéflexesCyberTerminé, 'email'> & { idUtilisateur?: string }
>;

type DonneesOutilTéléchargé = Evenement<
  'OUTIL_TÉLÉCHARGÉ',
  Omit<OutilTéléchargé, 'email'> & { idUtilisateur?: string }
>;

type DonnéesRetourOutil = Evenement<'RETOUR_OUTIL_DONNE', RetourOutilDonné>;

type DonneesTestHameçonnageRéponseSoumise = Evenement<
  'TEST_HAMECONNAGE_REPONSE_SOUMISE',
  Omit<TestHameçonnageRéponseSoumise, 'email'> & { idUtilisateur?: string }
>;

type DonneesTestHameçonnageTerminé = Evenement<
  'TEST_HAMECONNAGE_TERMINE',
  Omit<TestHameçonnageTerminé, 'email'> & { idUtilisateur?: string }
>;

type DonnéesCampagneDeSensibilisationTéléchargée = Evenement<
  'CAMPAGNE_DE_SENSIBILISATION_TÉLÉCHARGÉE',
  { avecLogo: boolean; idUtilisateur: string; parcours?: Parcours }
>;

type DonnéesPssiTéléchargée = Evenement<'PSSI_TÉLÉCHARGÉE', { idUtilisateur: string; parcours?: Parcours }>;
