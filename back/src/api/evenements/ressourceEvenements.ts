import { Response, Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Utilisateur } from '@metier/utilisateur.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';
import { PssiTéléchargée } from '@bus/evenements/pssiTelechargee.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { valideCorpsRequete } from '../zod.js';
import {
  schémaCorpsCampagneDeSensibilisationTéléchargée,
  schémaCorpsPssiTéléchargée,
} from './ressourceEvenements.schema.js';

import CorpsDeRequêteTypée = Express.CorpsDeRequeteTypee;

export const ressourceÉvènements = ({
  middleware,
  entrepotUtilisateur,
  adaptateurHachage,
  busEvenements,
}: ConfigurationServeur) => {
  const routeur = Router();

  routeur.post(
    '/campagne-de-sensibilisation-telechargee',
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(schémaCorpsCampagneDeSensibilisationTéléchargée),
    filetRouteAsynchrone(
      async (
        requête: CorpsDeRequêteTypée<z.output<typeof schémaCorpsCampagneDeSensibilisationTéléchargée>>,
        réponse: Response
      ) => {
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

  routeur.post(
    '/pssi-telechargee',
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(schémaCorpsPssiTéléchargée),
    filetRouteAsynchrone(async (requête: CorpsDeRequêteTypée<unknown>, réponse: Response) => {
      const utilisateur = requête.utilisateur as Utilisateur;

      await busEvenements.publie(
        new PssiTéléchargée({
          email: utilisateur.email,
          parcours: utilisateur.parcoursActuel() ?? undefined,
        })
      );

      réponse.sendStatus(HttpStatusCode.Created);
    })
  );

  return routeur;
};
