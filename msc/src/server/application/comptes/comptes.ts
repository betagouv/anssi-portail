import { encode } from 'html-entities';
import jsonwebtoken from 'jsonwebtoken';

import { UtilisateurDéjàExistant } from '@metier/entrepotUtilisateur.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { CompteCree, type payloadDeCréationDeCompte } from '@bus/evenements/compteCree.js';
import type { ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { Erreur } from '../../../lib/erreur.js';
import type { ConfigurationServeur } from '../../configurationServeur.js';
import type { CréationCompte } from './creationCompte.js';

const { JsonWebTokenError } = jsonwebtoken;

class ErreurAjoutUtilisateur extends Erreur {
  constructor(cause?: unknown) {
    super();
    this.cause = cause;
  }
}

export const comptes = ({
  adaptateurHachage,
  adaptateurJWT,
  adaptateurProfilAnssi,
  adaptateurRechercheEntreprise,
  busEvenements,
  entrepotUtilisateur,
  rapporteur,
}: ConfigurationServeur) => ({
  créeCompte: async (donnéesCompte: CréationCompte, suivi: CompteCree['suivi']) => {
    const { telephone, domainesSpecialite, siretEntite, cguAcceptees, infolettreAcceptee, pixelDeSuiviAccepté, token } =
      donnéesCompte;

    try {
      const { email, prenom, nom, siret } = adaptateurJWT.decode(token);
      const utilisateur = new Utilisateur(
        {
          email,
          prenom,
          nom,
          telephone,
          domainesSpecialite,
          siretEntite: siret ?? siretEntite,
          cguAcceptees,
          infolettreAcceptee,
          pixelDeSuiviAccepté,
        },
        adaptateurRechercheEntreprise,
        adaptateurHachage
      );
      await entrepotUtilisateur.ajoute(utilisateur);

      const données: payloadDeCréationDeCompte = {
        email,
        prenom,
        nom,
        infoLettre: infolettreAcceptee,
        telephone: encode(telephone),
        pixelDeSuiviAccepté,
        suivi,
      };
      await busEvenements.publie(new CompteCree(données));
      return 'créé' as const;
    } catch (erreur) {
      if (erreur instanceof UtilisateurDéjàExistant) return 'déjà-existant' as const;
      if (erreur instanceof JsonWebTokenError) return 'jeton-invalide' as const;
      rapporteur.erreur(new ErreurAjoutUtilisateur(erreur));
      return 'échec' as const;
    }
  },
  informationsCréation: async (jeton: string) => {
    try {
      const informations = adaptateurJWT.decode(jeton);
      const profilAnssi = await adaptateurProfilAnssi.recupere(informations.email);

      // eslint-disable-next-line no-console
      console.log(`INFO CREATION COMPTE avec le SIRET récupéré par ProConnect: ${informations.siret}`);

      let organisation: ResultatRechercheEntreprise | undefined;
      if (!profilAnssi && informations.siret) {
        organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(informations.siret, null);
        // eslint-disable-next-line no-console
        console.log(`INFO CREATION COMPTE organisation retrouvée via API recherche: ${JSON.stringify(organisation)}`);
      }

      return {
        email: informations.email,
        prenom: informations.prenom,
        nom: informations.nom,
        ...(organisation && {
          organisation: { departement: organisation.departement, nom: organisation.nom, siret: organisation.siret },
        }),
        ...profilAnssi,
        domainesSpecialite: profilAnssi?.domainesSpecialite,
      };
    } catch {
      return undefined;
    }
  },
});
