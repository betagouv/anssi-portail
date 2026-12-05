import type { GuideDocumentaire } from './src/lib/catalogue/Guide.types.js';
import type { SanteGuides } from './src/lib/catalogue/santeGuide.js';
import type { ContactsInitiaux } from './src/lib/contacts/contacts.type.js';
import type { InformationsProfessionnelles } from './src/lib/creation-compte/creationCompte.js';
import type { Financement, RésuméFinancement } from './src/lib/financements/financement.js';
import type { KitRelais } from './src/lib/kit-relais/kitRelais.js';
import type { StatistiquesMiniTests } from './src/lib/mini-tests/statistiquesMiniTests.js';
import type { EtatQuestionnaire } from './src/lib/nis2-simulateur/metier/EtatQuestionnaire.js';
import type { IdNiveau } from './src/lib/niveaux-maturite/NiveauxMaturite.type.js';
import type { Mesure, Module, PriseEnCompteRéponseApi } from './src/lib/parcours-securisation/mesures/mesure.js';
import type { APIObservatoire } from './src/lib/passerelles/observatoire.js';
import type { APIStatistiques } from './src/lib/passerelles/statistiquesMSC.js';
import type { ProfilNavigation } from './src/lib/stores/profil.js';
import type {
  InfosOrganisation,
  RepartitionResultatsTestPourUnNiveau,
  RéponsesResultatTest,
} from './src/lib/test-maturite/ResultatsTest.type.js';
import type { ReponseCreationSessionGroupe, ResultatSession } from './src/lib/test-maturite/SessionGroupe.js';
import type { CréationCompte } from './src/server/application/comptes/creationCompte.js';
import type { SaisieRéaction } from './src/server/application/mini-tests/reaction.js';
import type { RéponseHameçonnage } from './src/server/application/mini-tests/reponseHameconnage.js';
import type { RéponseRéflexesCyber } from './src/server/application/mini-tests/reponseReflexesCyber.js';
import type { RéponseVraiFaux } from './src/server/application/mini-tests/reponseVraiFaux.js';
import type { SaisieRésultatMaturité } from './src/server/application/mini-tests/resultatMaturite.js';
import type { SaisieTestExposition } from './src/server/application/mini-tests/testExposition.js';
import type { DemandeDiagnostic } from './src/server/application/mon-aide-cyber/demandeAide.js';
import type { SaisieAvisParcours } from './src/server/application/parcours/avis.js';
import type { Article } from './src/server/metier/blog/article.js';
import type { RésuméArticle } from './src/server/metier/blog/resumeArticle.js';
import type { AvisUtilisateur, RetourExperience } from './src/server/metier/messagerieInstantanee.js';
import type { QuestionVraieFausse } from './src/server/metier/mini-tests/vrai-faux/questionVraieFausse.js';
import type { Exigence, Langue, Referentiel } from './src/server/metier/nis2/exigence.js';
import type { FiltresObservatoire } from './src/server/metier/observatoire.js';

export interface RequêteAvecContexte {
  msc?: { statutRendu: number; readonly contexte: ContexteMSC };
}

export type SuiviCréationCompte =
  { campagne?: string; source?: string; parcoursDestination?: 'allégé' | 'complet' } | undefined;

export type Téléchargement = {
  corps: BodyInit;
  type: string;
  taille?: number;
  nomEntreGuillemets?: string;
};

export interface ContexteMSC {
  prépareConnexion: () => void;
  consulteParcours: (url: URL, id?: string) => Promise<Response | undefined>;
  vérifieSessionFacultative: () => Response | undefined;
  chargeSitemap: () => Promise<string>;
  campagneTéléchargée: (avecLogo: boolean) => Promise<boolean>;
  chargeDocumentPublic: (
    requête: Request,
    nom: string,
    bucket: 'GUIDES' | 'RESSOURCES_CYBER' | 'VISAS'
  ) => Promise<Response>;
  documentsGuide: {
    autorisé: () => Promise<boolean>;
    liste: (id: string) => Promise<{ libelle: string; nomFichier: string; chemin: URL }[] | undefined>;
    ajoute: (
      id: string,
      document: File,
      nom: string,
      libellé: string,
      génèreVisuel: boolean
    ) => Promise<'guide-introuvable' | 'déjà-présent' | 'ajouté'>;
    supprime: (id: string, nom: string) => Promise<'guide-introuvable' | 'document-introuvable' | 'supprimé'>;
  };
  créeDemandeAide: (demande: DemandeDiagnostic) => Promise<void>;
  listeFinancements: () => Promise<RésuméFinancement[]>;
  comptes: {
    créeCompte: (
      données: CréationCompte,
      suivi: SuiviCréationCompte
    ) => Promise<'créé' | 'déjà-existant' | 'jeton-invalide' | 'échec'>;
    informationsCréation: (jeton: string) => Promise<InformationsProfessionnelles | undefined>;
  };
  parcours: {
    dernièreMesurePriseEnCompte: () => Promise<string | undefined>;
    chargeMesure: (id: string) => Promise<Mesure | undefined>;
    chargeModule: (
      id: number
    ) => Promise<Pick<Module, 'nom' | 'description' | 'cibleBadge' | 'mesures'> | undefined | null>;
    chargeParcoursComplet: () => Promise<Module[] | undefined>;
    prendEnCompte: (id: string) => Promise<PriseEnCompteRéponseApi | 'mesure-introuvable' | 'indisponible'>;
    avisMesure: (
      id: string,
      retour: 'POSITIF' | 'NEGATIF',
      commentaire?: string
    ) => Promise<'enregistré' | 'mesure-introuvable' | 'indisponible'>;
    avisParcours: (saisie: SaisieAvisParcours, pageSource?: string) => Promise<'enregistré' | 'indisponible'>;
    exporteCsv: () => Promise<string>;
    récompenses: (
      format: 'visuels' | 'attestation'
    ) => Promise<Uint8Array<ArrayBuffer> | 'badge-verrouillé' | 'indisponible'>;
  };
  maturité: {
    dernierRésultat: () => Promise<
      | {
          reponses: RéponsesResultatTest;
          dateRealisation: Date;
          idNiveau: IdNiveau;
          organisation?: InfosOrganisation;
        }
      | undefined
    >;
    résultats: () => Promise<
      { id: string; niveau: IdNiveau; dateRealisation: Date; reponses: RéponsesResultatTest }[] | undefined
    >;
    enregistreRésultat: (saisie: SaisieRésultatMaturité) => Promise<{ id: string }>;
    revendiqueRésultat: (id: string) => Promise<'introuvable' | 'interdit' | 'indisponible' | 'revendiqué'>;
    répartition: (filtres: {
      region?: string;
      secteur?: string;
      tailleOrganisation?: string;
    }) => Promise<RepartitionResultatsTestPourUnNiveau[] | undefined>;
    créeSession: () => Promise<ReponseCreationSessionGroupe>;
    vérifieSession: (code: string) => Promise<boolean>;
    résultatsSession: (code: string) => Promise<ResultatSession | undefined>;
  };
  miniTests: {
    compteursEtRéactions: () => Promise<StatistiquesMiniTests>;
    questionsVraiFaux: () => Promise<QuestionVraieFausse[]>;
    chargeRésultats: () => Promise<
      | ({ maturité: { réalisé: boolean; niveau?: IdNiveau } } & Record<
          'vraiFaux' | 'exposition' | 'hameçonnage' | 'réflexesCyber',
          { réalisé: boolean }
        >)
      | undefined
    >;
    soumetRéponseVraiFaux: (saisie: RéponseVraiFaux) => Promise<void>;
    soumetRéponseRéflexesCyber: (saisie: RéponseRéflexesCyber) => Promise<void>;
    soumetRéponseHameçonnage: (saisie: RéponseHameçonnage) => Promise<void>;
    soumetTestExposition: (saisie: SaisieTestExposition) => Promise<void>;
    commente: (miniTest: string, retour: 'POSITIF' | 'NEGATIF', commentaire?: string) => Promise<boolean>;
    ajusteRéaction: (saisie: SaisieRéaction, action: 'ajoute' | 'retire') => Promise<boolean>;
  };
  outils: {
    télécharge: (nom: string) => Promise<Téléchargement | undefined | null>;
    enregistreRetour: (outil: string, retour: 'POSITIF' | 'NEGATIF', commentaire?: string) => Promise<boolean>;
  };
  nis2: {
    simulation: (réponses: EtatQuestionnaire) => Promise<void>;
    exporteCsv: (source: Referentiel, cible: Referentiel, langue: Langue) => Promise<string>;
    exigences: (source: Referentiel, cible: Referentiel) => Promise<Exigence[]>;
  };
  favoris: {
    liste: () => Promise<{ ids: string[]; idListeFavoris?: string } | undefined>;
    ajoute: (idItemCyber: string) => Promise<boolean>;
    retire: (id: string) => Promise<boolean>;
    partage: (id: string) => Promise<{ prenom: string; favorisPartages: string[] } | undefined>;
  };
  publications: {
    abonnementInfolettre: (email: string) => Promise<void>;
    avisUtilisateur: (avis: AvisUtilisateur) => Promise<void>;
    retourExpérience: (retour: RetourExperience) => Promise<void>;
  };
  contenus: {
    commenteArticle: (slug: string, retour: 'POSITIF' | 'NEGATIF', commentaire?: string) => Promise<boolean>;
    chargeContacts: () => Promise<ContactsInitiaux>;
    guidesPubliés: (mode?: 'travail') => Promise<GuideDocumentaire[]>;
    guidesDeMêmesCollections: (slug: string) => Promise<GuideDocumentaire[] | undefined>;
    contacts: (
      région?: string
    ) => Promise<{ contactsInitiaux: ContactsInitiaux; regionInitiale: string; seo?: Métadonnées } | undefined>;
    guide: (id: string) => Promise<{ publié: boolean; guideInitial: GuideDocumentaire; seo: Métadonnées } | undefined>;
    financement: (id: string) => Promise<{ financementInitial: Financement; seo: Métadonnées } | undefined>;
    articles: () => Promise<RésuméArticle[]>;
    article: (slug: string) => Promise<{ articlePréchargé: Article; seo: Métadonnées } | undefined>;
  };
  annuaire: {
    departements: readonly { code: string; nom: string; codeRegion: string }[];
    régions: readonly { codeIso: string; nom: string }[];
    secteurs: readonly { code: string; libelle: string }[];
    tranchesEffectifEtablissement: readonly { code: string; libelle: string }[];
    chercheOrganisations: (recherche: string, département?: string) => Promise<unknown[]>;
  };
  chargeExigencesNis2: () => Promise<unknown[]>;
  chargeStatistiques: () => Promise<APIStatistiques>;
  chargeStatistiquesAccompagnement: () => Promise<Pick<APIStatistiques, 'diagnosticsCyber' | 'parcoursSécurisation'>>;
  chargeSantéGuides: () => Promise<SanteGuides>;
  chargeObservatoire: (filtres: FiltresObservatoire) => Promise<APIObservatoire>;
  chargeKitRelais: () => Promise<KitRelais | undefined>;
  sessionAuthentifiée: () => boolean;
  proConnect: {
    commenceConnexion: () => Promise<{ url: string; state: string; nonce: string }>;
    commenceDéconnexion: () => Promise<{ url: string; state: string }>;
    authentifie: (
      url: URL,
      état: { state: string; nonce: string }
    ) => Promise<
      | { type: 'session' }
      | { type: 'mfa-insuffisante' }
      | { type: 'création-compte'; token: string }
      | { type: 'refusée' }
    >;
    fermeSession: () => void;
  };
  chargeProfilNavigation: () => Promise<ProfilNavigation | undefined>;
  espaceConnectéActivé: boolean;
  observatoireActivé: boolean;
  maintenance?: { jour: string; heure: string };
  rapporteur: { erreur(erreur: unknown, message?: string): void };
  politiqueDeSécurité: string;
  statutRendu: number;
}

type Métadonnées = { titre: string; nom: string; description: string };
