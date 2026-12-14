import { randomUUID } from 'node:crypto';
import cors from 'cors';
import { Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ÉvaluateurRéponseExposition } from '@metier/mini-tests/exposition/evaluateurReponseExposition.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { valideCorpsRequete } from '../../zod.js';
import { schemaPostTestExposition } from './ressourceTestsExposition.schema.js';

export const ressourceTestsExposition = ({
  busEvenements,
  middleware,
  entrepotUtilisateur,
  entrepôtRésultatTestExposition,
  adaptateurHachage,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.options('/', cors());
  routeur.post(
    '/',
    cors(),
    valideCorpsRequete(schemaPostTestExposition),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    async (requête, réponse) => {
      const { typeOrganisation, secteur, facteursAggravant } = requête.body;

      const évaluateur = new ÉvaluateurRéponseExposition(
        typeOrganisation,
        secteur,
        facteursAggravant,
        entrepôtRésultatTestExposition
      );
      await évaluateur.évalue({
        busÉvénements: busEvenements,
        idCorrélation: randomUUID(),
        utilisateur: requête.utilisateur,
      });
      réponse.sendStatus(HttpStatusCode.Created);
    }
  );

  return routeur;
};
