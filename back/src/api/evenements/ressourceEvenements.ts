import { Response, Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Utilisateur } from '@metier/utilisateur.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { valideCorpsRequete, valideParametresRequete } from '../zod.js';
import { schémaCorpsRessourceÉvènements, schémaParamètreRessourceÉvènements } from './ressourceEvenements.schema.js';

import CorpsDeRequêteTypée = Express.CorpsDeRequeteTypee;

export const ressourceÉvènements = ({
  middleware,
  entrepotUtilisateur,
  adaptateurHachage,
  busEvenements,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.post(
    '/:evenement',
    valideParametresRequete(schémaParamètreRessourceÉvènements),
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(schémaCorpsRessourceÉvènements),
    filetRouteAsynchrone(
      async (requête: CorpsDeRequêteTypée<z.output<typeof schémaCorpsRessourceÉvènements>>, réponse: Response) => {
        const { avecLogo } = requête.body;
        const utilisateur = requête.utilisateur as Utilisateur;

        await busEvenements.publie(
          new CampagneDeSensibilisationTéléchargée({
            avecLogo,
            email: utilisateur.email,
            parcours: utilisateur.parcoursActuel() ?? undefined,
          })
        );

        réponse.sendStatus(HttpStatusCode.Created);
      }
    )
  );

  return routeur;
};
