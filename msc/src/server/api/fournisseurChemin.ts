import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface FournisseurChemin {
  front: {
    police: (nomDePolice: string) => string;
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

const dossierMsc = dirname(fileURLToPath(import.meta.resolve('@anssi-portail/msc/package.json')));
const cheminBackDepuisApi = (...paths: string[]) => join(dossierMsc, 'src/server/api', ...paths);
const cheminBackDepuisMesures = (...paths: string[]) => cheminBackDepuisApi('mesures', ...paths);
const cheminBackDepuisOutils = (...paths: string[]) => cheminBackDepuisApi('outils', ...paths);

export const fournisseurChemin: FournisseurChemin = {
  front: {
    police: (nomDePolice: string) => join(dossierMsc, 'static/assets/fonts', nomDePolice),
  },
  back: {
    csvNis2Simulateur: () =>
      join(dossierMsc, 'src/lib/nis2-simulateur/metier/questionnaire/specifications-completes.csv'),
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
