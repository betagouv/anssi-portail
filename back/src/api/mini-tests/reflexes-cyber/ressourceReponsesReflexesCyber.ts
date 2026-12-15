import cors from 'cors';
import { Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ÉvaluateurRéponseRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/reflexesCyber.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { filetRouteAsynchrone } from '../../middlewares/middleware.js';
import { valideCorpsRequete } from '../../zod.js';
import { schemaPostRéponsesRéflexesCyber } from './ressourceReponsesReflexesCyber.schema.js';

import CorpsDeRequeteTypee = Express.CorpsDeRequeteTypee;

export const ressourceRéponsesRéflexesCyber = ({
  busEvenements,
  middleware,
  adaptateurHachage,
  entrepotUtilisateur,
  entrepôtRésultatTestRéflexesCyber,
}: ConfigurationServeur) => {
  const routeur = Router();
  const autoriseOriginesExternes = cors({ methods: ['POST'] });
  routeur.options('/', autoriseOriginesExternes);
  routeur.post(
    '/',
    autoriseOriginesExternes,
    valideCorpsRequete(schemaPostRéponsesRéflexesCyber),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    filetRouteAsynchrone(
      async (requête: CorpsDeRequeteTypee<z.output<typeof schemaPostRéponsesRéflexesCyber>>, reponse) => {
        const évaluateur = new ÉvaluateurRéponseRéflexesCyber(
          requête.body.numéroÉvènement,
          requête.body.idScénario,
          requête.body.idRôle,
          requête.body.réflexe,
          requête.body.idCorrélation,
          entrepôtRésultatTestRéflexesCyber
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
      }
    )
  );
  return routeur;
};
