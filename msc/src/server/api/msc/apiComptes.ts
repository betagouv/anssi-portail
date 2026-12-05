import { encode } from 'html-entities';
import jsonwebtoken from 'jsonwebtoken';

import { UtilisateurDéjàExistant } from '@metier/entrepotUtilisateur.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { CompteCree, type payloadDeCréationDeCompte } from '@bus/evenements/compteCree.js';
import { valideLeCorpsJSON } from '@http/corpsJson.js';
import { parametresRepetes } from '@http/parametresRepetes.js';
import type { ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { Erreur } from '../../../lib/erreur.js';
import type { ConfigurationServeur } from '../../configurationServeur.js';
import { schemaRessourceUtilisateurs } from '../ressourceUtilisateurs.schema.js';

const { JsonWebTokenError } = jsonwebtoken;

class ErreurAjoutUtilisateur extends Erreur {
  constructor(cause?: unknown) {
    super();
    this.cause = cause;
  }
}

const suiviDe = (paramètres: URLSearchParams): CompteCree['suivi'] => {
  const valeurs = parametresRepetes(paramètres);
  const campagne = typeof valeurs.campagne === 'string' ? valeurs.campagne : undefined;
  const source = typeof valeurs.pageSource === 'string' ? valeurs.pageSource : undefined;
  const redirection = typeof valeurs.redirectUrl === 'string' ? valeurs.redirectUrl : undefined;

  let parcoursDestination: 'allégé' | 'complet' | undefined;
  if (redirection && URL.canParse(redirection)) {
    const chemin = new URL(redirection).pathname;
    if (chemin === '/parcours-complet') parcoursDestination = 'complet';
    if (chemin === '/modules/1') parcoursDestination = 'allégé';
  }
  if (!campagne && !source && !parcoursDestination) return;
  return {
    ...(campagne && { campagne }),
    ...(source && { source }),
    ...(parcoursDestination && { parcoursDestination }),
  };
};

export const apiComptes = ({
  adaptateurHachage,
  adaptateurJWT,
  adaptateurProfilAnssi,
  adaptateurRechercheEntreprise,
  busEvenements,
  entrepotUtilisateur,
  rapporteur,
}: ConfigurationServeur) => ({
  créeCompte: async (requête: Request, paramètres: URLSearchParams) => {
    const validation = await valideLeCorpsJSON(requête, schemaRessourceUtilisateurs);
    if ('erreur' in validation) return validation.erreur;
    const { telephone, domainesSpecialite, siretEntite, cguAcceptees, infolettreAcceptee, pixelDeSuiviAccepté, token } =
      validation.données;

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
        suivi: suiviDe(paramètres),
      };
      await busEvenements.publie(new CompteCree(données));
      return new Response('Created', { status: 201 });
    } catch (erreur) {
      if (erreur instanceof UtilisateurDéjàExistant) return new Response(null, { status: 204 });
      if (erreur instanceof JsonWebTokenError)
        return Response.json({ erreur: 'Le token est invalide' }, { status: 400 });
      rapporteur.erreur(new ErreurAjoutUtilisateur(erreur));
      return new Response('Internal Server Error', { status: 500 });
    }
  },
  informationsCréation: async (jetons: string[]) => {
    if (jetons.length !== 1 || !jetons[0]) return new Response('Unauthorized', { status: 401 });
    try {
      const informations = adaptateurJWT.decode(jetons[0]);
      const profilAnssi = await adaptateurProfilAnssi.recupere(informations.email);

      // eslint-disable-next-line no-console
      console.log(`INFO CREATION COMPTE avec le SIRET récupéré par ProConnect: ${informations.siret}`);

      let organisation: ResultatRechercheEntreprise | undefined;
      if (!profilAnssi && informations.siret) {
        organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(informations.siret, null);
        // eslint-disable-next-line no-console
        console.log(`INFO CREATION COMPTE organisation retrouvée via API recherche: ${JSON.stringify(organisation)}`);
      }

      return Response.json({
        email: informations.email,
        prenom: informations.prenom,
        nom: informations.nom,
        ...(organisation && {
          organisation: { departement: organisation.departement, nom: organisation.nom, siret: organisation.siret },
        }),
        ...profilAnssi,
        domainesSpecialite: profilAnssi?.domainesSpecialite,
      });
    } catch {
      return new Response('Unauthorized', { status: 401 });
    }
  },
});
