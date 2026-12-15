import cors from 'cors';
import { Router } from 'express';
import { z } from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ÉvaluateurRéponseHameçonnage } from '@metier/mini-tests/hameconnage/evaluateurReponseHameconnage.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { filetRouteAsynchrone } from '../../middlewares/middleware.js';
import { valideCorpsRequete } from '../../zod.js';
import { schémaPostRéponsesHameçonnage } from './ressourceReponsesHameconnage.schema.js';

import CorpsDeRequeteTypee = Express.CorpsDeRequeteTypee;

export const ressourceRéponsesHameçonnage = ({
  busEvenements,
  middleware,
  entrepotUtilisateur,
  entrepôtRésultatTestHameçonnage,
  adaptateurHachage,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.options('/', cors());
  routeur.post(
    '/',
    cors(),
    valideCorpsRequete(schémaPostRéponsesHameçonnage),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    filetRouteAsynchrone(
      async (requête: CorpsDeRequeteTypee<z.output<typeof schémaPostRéponsesHameçonnage>>, réponse) => {
        const évaluateur = new ÉvaluateurRéponseHameçonnage(
          requête.body.idMail,
          requête.body.réponse,
          requête.body.numéroRéponse,
          requête.body.idCorrélation,
          entrepôtRésultatTestHameçonnage
        );
        const résultat = await évaluateur.évalue({
          busÉvénements: busEvenements,
          utilisateur: requête.utilisateur,
          score: requête.body.score,
        });
        if (!résultat) {
          return réponse.sendStatus(HttpStatusCode.Created);
        }
        return réponse.status(HttpStatusCode.Created).send({ id: résultat.id });
      }
    )
  );

  return routeur;
};
