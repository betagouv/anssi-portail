import { Response, Router } from 'express';
import { encode } from 'html-entities';
import jsonwebtoken from 'jsonwebtoken';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { UtilisateurDéjàExistant } from '@metier/entrepotUtilisateur.js';
import { Utilisateur } from '@metier/utilisateur.js';
import { CompteCree, payloadDeCréationDeCompte } from '@bus/evenements/compteCree.js';

import { Erreur } from '../erreur.js';
import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { schemaRessourceUtilisateurs } from './ressourceUtilisateurs.schema.js';
import { valideCorpsRequete } from './zod.js';

const { JsonWebTokenError } = jsonwebtoken;

import CorpsDeRequeteTypee = Express.CorpsDeRequeteTypee;

class ErreurAjoutUtilisateur extends Erreur {
  constructor(cause?: unknown) {
    super();
    this.cause = cause;
  }
}

const construitLeSuiviDepuisLaRequête = (
  requête: CorpsDeRequeteTypee<z.output<typeof schemaRessourceUtilisateurs>>
): CompteCree['suivi'] => {
  const { campagne, redirectUrl, pageSource } = requête.query;

  const parcoursDestination = ((redirectUrl) => {
    try {
      const chemin = new URL(redirectUrl as string).pathname;
      if (chemin === '/parcours-complet') return 'complet';
      if (chemin === '/modules/1') return 'allégé';
    } catch {
      return undefined;
    }
  })(redirectUrl);

  if (!campagne && !parcoursDestination && !pageSource) return undefined;

  const suivi: CompteCree['suivi'] = {
    ...(campagne && { campagne: campagne as string }),
    ...(parcoursDestination && { parcoursDestination }),
    ...(pageSource && { source: pageSource as string }),
  };

  return suivi;
};

const ressourceUtilisateurs = ({
  busEvenements,
  rapporteur,
  entrepotUtilisateur,
  adaptateurRechercheEntreprise,
  adaptateurJWT,
  adaptateurHachage,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.post(
    '/',
    valideCorpsRequete(schemaRessourceUtilisateurs),
    filetRouteAsynchrone(
      async (requete: CorpsDeRequeteTypee<z.output<typeof schemaRessourceUtilisateurs>>, reponse: Response) => {
        const {
          telephone,
          domainesSpecialite,
          siretEntite,
          cguAcceptees,
          infolettreAcceptee,
          pixelDeSuiviAccepté,
          token,
        } = requete.body;

        try {
          const { email, nom, prenom, siret } = adaptateurJWT.decode(token);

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

          const payloadDeCréationdeCompte: payloadDeCréationDeCompte = {
            email,
            prenom,
            nom,
            infoLettre: infolettreAcceptee,
            // suite à la suppression de l'aseptisation, on force un encodage pour garder des données consistantes dans la base de données Journal
            telephone: encode(telephone),
            pixelDeSuiviAccepté,
            suivi: construitLeSuiviDepuisLaRequête(requete),
          };

          await busEvenements.publie(new CompteCree(payloadDeCréationdeCompte));

          reponse.sendStatus(HttpStatusCode.Created);
        } catch (error) {
          if (error instanceof UtilisateurDéjàExistant) {
            reponse.sendStatus(HttpStatusCode.NoContent);
            return;
          }
          if (error instanceof JsonWebTokenError) {
            reponse.status(HttpStatusCode.BadRequest).send({ erreur: 'Le token est invalide' });
            return;
          }

          const erreur = new ErreurAjoutUtilisateur(error);
          rapporteur.erreur(erreur);
          reponse.sendStatus(HttpStatusCode.InternalServerError);
        }
      }
    )
  );
  return routeur;
};

export { ressourceUtilisateurs };
