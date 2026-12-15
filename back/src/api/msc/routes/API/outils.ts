import { readFile } from 'node:fs/promises';
import { Express, RequestHandler } from 'express';

import { Outil } from '@metier/outils/outils.js';
import { RappelAnnuel } from '@metier/outils/rappelAnnuel.js';
import {
  rappelMiseAJourAnnuaireContacts,
  rappelMiseAJourCartographie,
  rappelMiseAJourInventaireComposantsObsolètes,
  rappelMiseAJourListeDActivités,
  rappelMiseAJourListeInterconnexions,
  rappelMiseAJourListePrestatairesEtFournisseurs,
  rappelRevueComptesUtilisateurs,
  rappelRevueDroitsDAccès,
  rappelRevuePolitiquesDeSécurité,
  rappelTestRestaurationSauvegardes,
} from '@metier/outils/rappelsDeMiseAJour.js';

import { ConfigurationServeur } from '../../../configurationServeur.js';
import { FournisseurChemin } from '../../../fournisseurChemin.js';
import { ressourceCampagneDeSensibilisation } from '../../../outils/campagneDeSensibilisation/ressourceCampagneDeSensibilisation.js';
import { ressourceModeleAnnuaireDeCrise } from '../../../outils/modeleAnnuaireDeCrise/ressourceModeleAnnuaireDeCrise.js';
import { ressourceModèleXslxGénérique } from '../../../outils/modeleXslxGenerique/ressourceModeleXslx.js';
import { ServiceModèleXslx } from '../../../outils/modeleXslxGenerique/serviceModeleXslx.js';
import { ressourceRappelIcsGénérique } from '../../../outils/rappelIcsGenerique/ressourceRappelIcs.js';
import { ressourceModèleDocx } from '../../../outils/ressourceModeleDocx.js';
import { ressourceRetoursSurOutil } from '../../../outils/ressourceRetoursSurOutil.js';
import { enregistreRouteDansExpress } from '../../enregistreRoutes.js';

type OutilDocx = Parameters<typeof ressourceModèleDocx>[1];

export const enregistreLesOutils = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = (suffixe: string, ...gestionnaires: RequestHandler[]) =>
    enregistreRouteDansExpress(app)(`/api/outils${suffixe}`, ...gestionnaires);

  enregistreRoute('/retours', ressourceRetoursSurOutil(configurationServeur));

  /// OUTILS XSLX
  enregistreRoute('/modele-annuaire-de-crise.xlsx', ressourceModeleAnnuaireDeCrise(configurationServeur));
  (
    [
      ['modele-liste-d-activites.xlsx', configurationServeur.serviceModèleListeDActivités],
      ['modele-modifications-mots-de-passe.xlsx', configurationServeur.serviceModèleModificationMotsDePasse],
      ['modele-raci.xlsx', configurationServeur.serviceModèleRACI],
      ['modele-revue-comptes-utilisateurs.xlsx', configurationServeur.serviceModèleRevueComptesUtilisateurs],
      ['modele-revue-droits-d-acces.xlsx', configurationServeur.serviceModèleRevueDroitsDAccès],
      [
        'modele-liste-prestataires-et-fournisseurs.xlsx',
        configurationServeur.serviceModeleListePrestatairesEtFournisseurs,
      ],
      ['modele-liste-interconnexions.xlsx', configurationServeur.serviceModeleListeInterconnexions],
      ['modele-inventaire-composants-obsoletes.xlsx', configurationServeur.serviceModeleInventaireComposantsObsoletes],
      ['modele-analyse-de-conformite.xlsx', configurationServeur.serviceModèleAnalyseDeConformité],
      [
        'plan-daction-de-conformite.xlsx',
        { génèreModèle: () => readFile(configurationServeur.fournisseurChemin.back.planDActionDeConformité()) },
      ],
      ['modele-cartographie.xlsx', configurationServeur.serviceModèleCartographie],
    ] satisfies [Outil, ServiceModèleXslx][]
  ).forEach(([outil, serviceXslx]) => {
    enregistreRoute(`/${outil}`, ressourceModèleXslxGénérique(configurationServeur, serviceXslx, outil));
  });

  /// OUTILS ICS
  (
    [
      ['rappel-mise-a-jour-annuaire-contacts.ics', rappelMiseAJourAnnuaireContacts],
      ['rappel-mise-a-jour-liste-d-activites.ics', rappelMiseAJourListeDActivités],
      ['rappel-mise-a-jour-liste-prestataires-et-fournisseurs.ics', rappelMiseAJourListePrestatairesEtFournisseurs],
      ['rappel-mise-a-jour-liste-interconnexions.ics', rappelMiseAJourListeInterconnexions],
      ['rappel-mise-a-jour-inventaire-composants-obsoletes.ics', rappelMiseAJourInventaireComposantsObsolètes],
      ['rappel-revue-comptes-utilisateurs.ics', rappelRevueComptesUtilisateurs],
      ['rappel-revue-droits-d-acces.ics', rappelRevueDroitsDAccès],
      ['rappel-mise-a-jour-cartographie.ics', rappelMiseAJourCartographie],
      ['rappel-revue-politiques-de-securite.ics', rappelRevuePolitiquesDeSécurité],
      ['rappel-test-restauration-sauvegardes.ics', rappelTestRestaurationSauvegardes],
    ] satisfies [Outil, RappelAnnuel][]
  ).forEach(([outil, rappel]) => {
    enregistreRoute(`/${outil}`, ressourceRappelIcsGénérique(configurationServeur, rappel, outil));
  });

  /// OUTILS DOCX
  (
    [
      ['modele-suivi-des-arrivees.docx', configurationServeur.fournisseurChemin.back.modèleSuiviDesArrivées],
      [
        'modele-suivi-de-changement-de-fonction.docx',
        configurationServeur.fournisseurChemin.back.modèleSuiviDeChangementDeFonction,
      ],
      ['modele-suivi-des-departs.docx', configurationServeur.fournisseurChemin.back.modèleSuiviDesDéparts],
    ] satisfies [OutilDocx, FournisseurChemin['back'][keyof FournisseurChemin['back']]][]
  ).forEach(([outil, cheminFichier]) => {
    enregistreRoute(`/${outil}`, ressourceModèleDocx(configurationServeur, outil, cheminFichier));
  });

  /// OUTILS AUTRE
  enregistreRoute('/campagne-de-sensibilisation', ressourceCampagneDeSensibilisation(configurationServeur));
};
