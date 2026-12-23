import { join } from 'path';

export interface FournisseurChemin {
  front: {
    sitemapXml: () => string;
    police: (nomDePolice: string) => string;
    robotsTxt: () => string;
    llmsTxt: () => string;

    serveur: () => string;

    assets: () => string;
    client: () => string;
    favicon: () => string;
  };
  back: {
    csvNis2Simulateur: () => string;
    attestationTypCyberdepart: () => string;
    badgePngRécompenseCyberdepart: () => string;
    banniereSvgRécompenseCyberdepart: () => string;
    modèleAnnuaireDeCrise: () => string;
    modèleAnalyseDeConformité: () => string;
    planDActionDeConformité: () => string;
    modèleCartographie: () => string;
    modèleListeDActivités: () => string;
    modèleRACI: () => string;
    modèleModificationsMotsDePasse: () => string;
    modèleRevueComptesUtilisateurs: () => string;
    modèleRevueDroitsDAccès: () => string;
    modèleListeDesPrestatairesEtFournisseurs: () => string;
    modèleListeDesInterconnexions: () => string;
    modèleInventaireDesComposantsObsolètes: () => string;
    modèleSuiviDesArrivées: () => string;
    modèleSuiviDeChangementDeFonction: () => string;
    modèleSuiviDesDéparts: () => string;
  };
}

const cheminFront = (...paths: string[]) => join(process.cwd(), 'front', ...paths);
const cheminBackDepuisSrc = (...paths: string[]) => join(process.cwd(), 'back', 'src', ...paths);
const cheminBackDepuisApi = (...paths: string[]) => cheminBackDepuisSrc('api', ...paths);
const cheminBackDepuisMesures = (...paths: string[]) => cheminBackDepuisApi('mesures', ...paths);
const cheminBackDepuisOutils = (...paths: string[]) => cheminBackDepuisApi('outils', ...paths);

export const fournisseurChemin: FournisseurChemin = {
  front: {
    sitemapXml: () => cheminFront('assets', 'sitemap.xml'),
    police: (nomDePolice: string) => cheminFront('assets', 'fonts', nomDePolice),
    robotsTxt: () => cheminFront('robots.txt'),
    llmsTxt: () => cheminFront('llms.txt'),

    serveur: () => cheminFront('dist', 'serveur', 'assets', 'serveur.js'),

    assets: () => cheminFront('assets'),
    client: () => cheminFront('dist', 'client'),
    favicon: () => cheminFront('favicon.ico'),
  },
  back: {
    csvNis2Simulateur: () =>
      cheminBackDepuisSrc('metier', 'nis2-simulateur', 'questionnaire', 'specifications-completes.csv'),
    attestationTypCyberdepart: () =>
      cheminBackDepuisMesures('ressourceRecompensesCyberDepart', 'attestation', 'attestation.typ'),
    badgePngRécompenseCyberdepart: () => cheminBackDepuisMesures('ressourceRecompensesCyberDepart', 'badge.png'),
    banniereSvgRécompenseCyberdepart: () => cheminBackDepuisMesures('ressourceRecompensesCyberDepart', 'banniere.svg'),
    modèleAnnuaireDeCrise: () => cheminBackDepuisOutils('modeleAnnuaireDeCrise', 'modele-annuaire-de-crise.xlsx'),
    modèleAnalyseDeConformité: () =>
      cheminBackDepuisOutils('modeleAnalyseDeConformite', 'modele-analyse-de-conformite.xlsx'),
    planDActionDeConformité: () => cheminBackDepuisOutils('planDActionDeConformite', 'plan-daction-de-conformite.xlsx'),
    modèleCartographie: () => cheminBackDepuisOutils('modeleCartographie', 'modele-cartographie.xlsx'),
    modèleListeDActivités: () => cheminBackDepuisOutils('modeleListeDActivites', 'modele-liste-d-activites.xlsx'),
    modèleRACI: () => cheminBackDepuisOutils('modeleRaci', 'modele-raci.xlsx'),
    modèleModificationsMotsDePasse: () =>
      cheminBackDepuisOutils('modeleModificationMotsDePasse', 'modele-modifications-mots-de-passe.xlsx'),
    modèleRevueComptesUtilisateurs: () =>
      cheminBackDepuisOutils('modeleRevueComptesUtilisateurs', 'modele-revue-comptes-utilisateurs.xlsx'),
    modèleRevueDroitsDAccès: () =>
      cheminBackDepuisOutils('modeleRevueDroitsDAcces', 'modele-revue-droits-d-acces.xlsx'),
    modèleListeDesPrestatairesEtFournisseurs: () =>
      cheminBackDepuisOutils('modeleListePrestatairesEtFournisseurs', 'modele-liste-prestataires-et-fournisseurs.xlsx'),
    modèleListeDesInterconnexions: () =>
      cheminBackDepuisOutils('modeleListeInterconnexions', 'modele-liste-interconnexions.xlsx'),
    modèleInventaireDesComposantsObsolètes: () =>
      cheminBackDepuisOutils('modele-inventaire-composants-obsoletes', 'modele-inventaire-composants-obsoletes.xlsx'),
    modèleSuiviDesArrivées: () => cheminBackDepuisOutils('modeleSuiviDesArrivees', 'modele-suivi-des-arrivees.docx'),
    modèleSuiviDeChangementDeFonction: () =>
      cheminBackDepuisOutils('modeleSuiviDeChangementDeFonction', 'modele-suivi-de-changement-de-fonction.docx'),
    modèleSuiviDesDéparts: () => cheminBackDepuisOutils('modeleSuiviDesDeparts', 'modele-suivi-des-departs.docx'),
  },
};
