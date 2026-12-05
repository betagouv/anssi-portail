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
const cheminRécompenses = (...chemin: string[]) =>
  join(dossierMsc, 'src/server/infra/recompenses-cyberdepart', ...chemin);
const cheminOutils = (...chemin: string[]) => join(dossierMsc, 'src/server/infra/outils', ...chemin);

export const fournisseurChemin: FournisseurChemin = {
  front: {
    police: (nomDePolice: string) => join(dossierMsc, 'static/assets/fonts', nomDePolice),
  },
  back: {
    csvNis2Simulateur: () =>
      join(dossierMsc, 'src/lib/nis2-simulateur/metier/questionnaire/specifications-completes.csv'),
    attestationTypCyberdepart: () => cheminRécompenses('attestation', 'attestation.typ'),
    badgePngRécompenseCyberdepart: () => cheminRécompenses('badge.png'),
    banniereSvgRécompenseCyberdepart: () => cheminRécompenses('banniere.svg'),
    modèleAnnuaireDeCrise: () => cheminOutils('modeleAnnuaireDeCrise', 'modele-annuaire-de-crise.xlsx'),
    modèleAnalyseDeConformité: () => cheminOutils('modeleAnalyseDeConformite', 'modele-analyse-de-conformite.xlsx'),
    planDActionDeConformité: () => cheminOutils('planDActionDeConformite', 'plan-daction-de-conformite.xlsx'),
    modèleCartographie: () => cheminOutils('modeleCartographie', 'modele-cartographie.xlsx'),
    modèleListeDActivités: () => cheminOutils('modeleListeDActivites', 'modele-liste-d-activites.xlsx'),
    modèleRACI: () => cheminOutils('modeleRaci', 'modele-raci.xlsx'),
    modèleModificationsMotsDePasse: () =>
      cheminOutils('modeleModificationMotsDePasse', 'modele-modifications-mots-de-passe.xlsx'),
    modèleRevueComptesUtilisateurs: () =>
      cheminOutils('modeleRevueComptesUtilisateurs', 'modele-revue-comptes-utilisateurs.xlsx'),
    modèleRevueDroitsDAccès: () => cheminOutils('modeleRevueDroitsDAcces', 'modele-revue-droits-d-acces.xlsx'),
    modèleListeDesPrestatairesEtFournisseurs: () =>
      cheminOutils('modeleListePrestatairesEtFournisseurs', 'modele-liste-prestataires-et-fournisseurs.xlsx'),
    modèleListeDesInterconnexions: () =>
      cheminOutils('modeleListeInterconnexions', 'modele-liste-interconnexions.xlsx'),
    modèleInventaireDesComposantsObsolètes: () =>
      cheminOutils('modele-inventaire-composants-obsoletes', 'modele-inventaire-composants-obsoletes.xlsx'),
    modèleSuiviDesArrivées: () => cheminOutils('modeleSuiviDesArrivees', 'modele-suivi-des-arrivees.docx'),
    modèleSuiviDeChangementDeFonction: () =>
      cheminOutils('modeleSuiviDeChangementDeFonction', 'modele-suivi-de-changement-de-fonction.docx'),
    modèleSuiviDesDéparts: () => cheminOutils('modeleSuiviDesDeparts', 'modele-suivi-des-departs.docx'),
  },
};
