import { openAsBlob } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';

import type { Téléchargement } from '@anssi-portail/msc/contexte';

import { estUnOutil, type Outil } from '@metier/outils/outils.js';
import type { RappelAnnuel } from '@metier/outils/rappelAnnuel.js';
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
} from '@metier/outils/rappelsDeMiseAJour.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';
import { RetourOutilDonné } from '@bus/evenements/retourOutilDonne.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { ServiceModèleXslx } from '../../infra/outils/modeleXslxGenerique/serviceModeleXslx.js';
import { génèreRappelIcs } from '../../infra/outils/rappelIcsGenerique/genereRappelIcs.js';

const typeXlsx = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const typeDocx = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const outils = (configuration: ConfigurationServeur) => {
  const { adaptateurHorloge, busEvenements, cellar, fournisseurChemin, serviceModeleAnnuaireDeCrise } = configuration;

  const modèleXlsx = (service: ServiceModèleXslx) => async (): Promise<Téléchargement> => ({
    corps: Uint8Array.from(await service.génèreModèle()),
    type: typeXlsx,
  });
  const rappelIcs = (rappel: RappelAnnuel) => async (): Promise<Téléchargement> => ({
    corps: await génèreRappelIcs(rappel, adaptateurHorloge),
    type: 'text/calendar; charset=utf-8',
  });
  const modèleDocx = (chemin: () => string) => async (): Promise<Téléchargement> => {
    const fichier = await openAsBlob(chemin());
    return { corps: fichier, type: typeDocx, taille: fichier.size };
  };

  const téléchargements: Record<Outil, (utilisateur: Utilisateur) => Promise<Téléchargement | undefined>> = {
    'modele-annuaire-de-crise.xlsx': async (utilisateur) => {
      const { codeActivite } = await utilisateur.organisation();
      const codeRégion = await utilisateur.codeRegion();
      const fichier = await serviceModeleAnnuaireDeCrise.génèreModèle({ codeActivité: codeActivite, codeRégion });
      return { corps: Uint8Array.from(fichier), type: typeXlsx };
    },
    'modele-liste-d-activites.xlsx': modèleXlsx(configuration.serviceModèleListeDActivités),
    'modele-modifications-mots-de-passe.xlsx': modèleXlsx(configuration.serviceModèleModificationMotsDePasse),
    'modele-raci.xlsx': modèleXlsx(configuration.serviceModèleRACI),
    'modele-revue-comptes-utilisateurs.xlsx': modèleXlsx(configuration.serviceModèleRevueComptesUtilisateurs),
    'modele-revue-droits-d-acces.xlsx': modèleXlsx(configuration.serviceModèleRevueDroitsDAccès),
    'modele-liste-prestataires-et-fournisseurs.xlsx': modèleXlsx(
      configuration.serviceModeleListePrestatairesEtFournisseurs
    ),
    'modele-liste-interconnexions.xlsx': modèleXlsx(configuration.serviceModeleListeInterconnexions),
    'modele-inventaire-composants-obsoletes.xlsx': modèleXlsx(configuration.serviceModeleInventaireComposantsObsoletes),
    'modele-analyse-de-conformite.xlsx': modèleXlsx(configuration.serviceModèleAnalyseDeConformité),
    'plan-daction-de-conformite.xlsx': modèleXlsx({
      génèreModèle: () => readFile(fournisseurChemin.back.planDActionDeConformité()),
    }),
    'modele-cartographie.xlsx': modèleXlsx(configuration.serviceModèleCartographie),
    'rappel-mise-a-jour-annuaire-contacts.ics': rappelIcs(rappelMiseAJourAnnuaireContacts),
    'rappel-mise-a-jour-liste-d-activites.ics': rappelIcs(rappelMiseAJourListeDActivités),
    'rappel-mise-a-jour-liste-prestataires-et-fournisseurs.ics': rappelIcs(
      rappelMiseAJourListePrestatairesEtFournisseurs
    ),
    'rappel-mise-a-jour-liste-interconnexions.ics': rappelIcs(rappelMiseAJourListeInterconnexions),
    'rappel-mise-a-jour-inventaire-composants-obsoletes.ics': rappelIcs(rappelMiseAJourInventaireComposantsObsolètes),
    'rappel-revue-comptes-utilisateurs.ics': rappelIcs(rappelRevueComptesUtilisateurs),
    'rappel-revue-droits-d-acces.ics': rappelIcs(rappelRevueDroitsDAccès),
    'rappel-mise-a-jour-cartographie.ics': rappelIcs(rappelMiseAJourCartographie),
    'rappel-revue-politiques-de-securite.ics': rappelIcs(rappelRevuePolitiquesDeSécurité),
    'modele-suivi-des-arrivees.docx': modèleDocx(fournisseurChemin.back.modèleSuiviDesArrivées),
    'modele-suivi-de-changement-de-fonction.docx': modèleDocx(fournisseurChemin.back.modèleSuiviDeChangementDeFonction),
    'modele-suivi-des-departs.docx': modèleDocx(fournisseurChemin.back.modèleSuiviDesDéparts),
    'campagne-de-sensibilisation': async () => {
      const fichier = await cellar.getStream('campagne-de-sensibilisation-V2.zip', 'RESSOURCES_CYBER');
      if (!fichier) return;
      return {
        corps: Readable.toWeb(fichier.flux) as unknown as ReadableStream<Uint8Array>,
        type: 'application/zip',
        taille: fichier.tailleDuContenu,
        nomEntreGuillemets: '"ANSSI - Campagne de sensibilisation.zip"',
      };
    },
  };

  return {
    télécharge: async (nom: string, utilisateur?: Utilisateur) => {
      if (!estUnOutil(nom)) return undefined;
      if (!utilisateur) return null;

      const fichier = await téléchargements[nom](utilisateur);
      if (!fichier) return undefined;
      await busEvenements.publie(new OutilTéléchargé(utilisateur.email, nom));

      return fichier;
    },
    enregistreRetour: async (outil: string, retour: 'POSITIF' | 'NEGATIF', commentaire?: string) => {
      if (!estUnOutil(outil)) return false;
      await busEvenements.publie(
        new RetourOutilDonné({
          retour,
          outil,
          ...(retour === 'NEGATIF' && { commentaire }),
        })
      );
      return true;
    },
  };
};
