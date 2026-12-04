import { readdirSync } from 'node:fs';
import { join } from 'path';

import { Erreur } from '../erreur.js';
import { ErreurTraverséeDeChemin } from './erreurs.js';

export class FichierInconnu extends Erreur {
  constructor(chemin: string) {
    super(`Fichier inconnu ${chemin}`);
  }
}

export interface FournisseurChemin {
  front: {
    sitemapXml: () => string;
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
  jekyll: {
    page403: () => string;
    page404: () => string;
    pageMaintenance: () => string;
    robotsTxt: () => string;
    llmsTxt: () => string;

    page: (nom: string) => string;
    ressource: (nom: string) => string;
    service: (nom: string) => string;
    composantSvelteCompilé: (nom: string) => string;

    assets: () => string;
    scripts: () => string;
    libSvelte: () => string;
    favicon: () => string;
  };
}

const valideChemin = (nomFichier: string): void => {
  const decodedPath = decodeURIComponent(nomFichier);
  if (decodedPath.includes('..') || decodedPath.startsWith('/') || decodedPath.startsWith('\\')) {
    throw new ErreurTraverséeDeChemin(`Tentative de path traversal détectée: ${nomFichier}`);
  }
};

export const construisListeFichiersDuSite = (racine: string) => {
  const repertoireAbsolu = join(process.cwd(), racine);
  return readdirSync(repertoireAbsolu, {
    recursive: true,
  }).map((fichier) => join(repertoireAbsolu, fichier as string));
};

const construisCheminVersArtefactJekyll = (...morceauxChemin: string[]): string => {
  for (const morceau of morceauxChemin) {
    valideChemin(morceau);
  }
  const chemin = join(process.cwd(), 'front', '_site', ...morceauxChemin);
  if (!siteFront.fichiers().includes(chemin)) {
    throw new FichierInconnu(chemin);
  }
  return chemin;
};

const cheminBackDepuisSrc = (...paths: string[]) => join(process.cwd(), 'back', 'src', ...paths);
const cheminBackDepuisApi = (...paths: string[]) => cheminBackDepuisSrc('api', ...paths);
const cheminBackDepuisMesures = (...paths: string[]) => cheminBackDepuisApi('mesures', ...paths);
const cheminBackDepuisOutils = (...paths: string[]) => cheminBackDepuisApi('outils', ...paths);

export const fournisseurChemin: FournisseurChemin = {
  front: {
    sitemapXml: () => join(process.cwd(), 'front', 'assets', 'sitemap.xml'),
    police: (nomDePolice: string) => join(process.cwd(), 'front', 'assets', 'fonts', nomDePolice),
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
  jekyll: {
    page403: () => construisCheminVersArtefactJekyll('403.html'),
    page404: () => construisCheminVersArtefactJekyll('404.html'),
    pageMaintenance: () => construisCheminVersArtefactJekyll('maintenance.html'),
    robotsTxt: () => construisCheminVersArtefactJekyll('robots.txt'),
    llmsTxt: () => construisCheminVersArtefactJekyll('llms.txt'),

    page: (nom: string) => construisCheminVersArtefactJekyll(nom, 'index.html'),
    ressource: (nom: string) => construisCheminVersArtefactJekyll('ressources', `${nom}.html`),
    service: (nom: string) => construisCheminVersArtefactJekyll('services', `${nom}.html`),
    composantSvelteCompilé: (nom: string) =>
      construisCheminVersArtefactJekyll('lib-svelte', 'dist', 'serveur', 'assets', `${nom}.js`),

    assets: () => join(process.cwd(), 'msc', 'dist', 'client', 'assets'),
    scripts: () => join(process.cwd(), 'msc', 'dist', 'client', 'scripts'),
    libSvelte: () => construisCheminVersArtefactJekyll('lib-svelte'),
    favicon: () => join(process.cwd(), 'msc', 'dist', 'client', 'favicon.ico'),
  },
};

const cacheFichiers: string[] = [];

export const siteFront = {
  fichiers: () => {
    if (cacheFichiers.length === 0) {
      cacheFichiers.push(...construisListeFichiersDuSite('front/_site'));
    }
    return cacheFichiers;
  },
};
