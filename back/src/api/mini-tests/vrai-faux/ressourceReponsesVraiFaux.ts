import cors from 'cors';
import { Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ÉvaluateurRéponseVraiFaux } from '@metier/mini-tests/vrai-faux/evaluateurReponseVraiFaux.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { filetRouteAsynchrone } from '../../middlewares/middleware.js';
import { valideCorpsRequete } from '../../zod.js';
import { schemaPostRéponsesVraiFaux } from './ressourceReponsesVraiFaux.schemas.js';

import CorpsDeRequeteTypee = Express.CorpsDeRequeteTypee;

export const ressourceRéponsesVraiFaux = ({
  busEvenements,
  entrepôtQuestionVraieFausse,
  entrepôtRésultatTestVraiFaux,
  middleware,
  entrepotUtilisateur,
  adaptateurHachage,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.options('/', cors());
  routeur.post(
    '/',
    cors(),
    valideCorpsRequete(schemaPostRéponsesVraiFaux),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    filetRouteAsynchrone(async (requête: CorpsDeRequeteTypee<z.output<typeof schemaPostRéponsesVraiFaux>>, reponse) => {
      const toutesLesQuestions = await entrepôtQuestionVraieFausse.tous();

      const évaluateur = new ÉvaluateurRéponseVraiFaux(
        toutesLesQuestions,
        requête.body.idQuestion,
        requête.body.réponseUtilisateur,
        requête.body.idCorrélation,
        entrepôtRésultatTestVraiFaux
      );
      const résultat = await évaluateur.évalue({
        busÉvénements: busEvenements,
        utilisateur: requête.utilisateur,
        score: requête.body.score,
      });

      if (!résultat) {
        return reponse.sendStatus(HttpStatusCode.Created);
      }
      return reponse.status(HttpStatusCode.Created).send({ id: résultat.id });
    })
  );
  return routeur;
};
