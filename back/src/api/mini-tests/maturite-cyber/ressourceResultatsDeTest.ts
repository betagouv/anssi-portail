import cors from 'cors';
import { Request, Response, Router } from 'express';
import z from 'zod';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ÉvaluateurRéponseMaturité } from '@metier/mini-tests/maturite-cyber/evaluateurReponseMaturite.js';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { filetRouteAsynchrone } from '../../middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { schemaRessourceResultatsDeTest } from './ressourceResultatsDeTest.schema.js';

import CorpsDeRequeteTypee = Express.CorpsDeRequeteTypee;

const ressourceResultatsDeTest = ({
  busEvenements,
  middleware,
  entrepôtRésultatTestMaturité,
  entrepotUtilisateur,
  adaptateurHachage,
  adaptateurRechercheEntreprise,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.options('/', cors());
  routeur.post(
    '/',
    cors(),
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(schemaRessourceResultatsDeTest),
    filetRouteAsynchrone(
      async (requete: CorpsDeRequeteTypee<z.output<typeof schemaRessourceResultatsDeTest>>, reponse: Response) => {
        const { tailleOrganisation, region, secteur, reponses, codeSessionGroupe } = requete.body;

        const évaluateur = new ÉvaluateurRéponseMaturité(
          {
            tailleOrganisation: tailleOrganisation ?? undefined,
            region: region ?? undefined,
            secteur: secteur ?? undefined,
            reponses,
            codeSessionGroupe,
          },
          entrepôtRésultatTestMaturité,
          adaptateurRechercheEntreprise
        );
        const résultatTest = await évaluateur.évalue({
          busÉvénements: busEvenements,
          utilisateur: requete.utilisateur,
        });

        reponse.status(HttpStatusCode.Created).send({ id: résultatTest.id });
      }
    )
  );
  routeur.get(
    '/',
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const resultatsDeTest = await entrepôtRésultatTestMaturité.pourUtilisateur(requete.utilisateur);

      reponse.send(
        resultatsDeTest.map((resultat) => ({
          id: resultat.id,
          niveau: resultat.niveau(),
          dateRealisation: resultat.dateRealisation,
          reponses: resultat.reponses,
        }))
      );
    })
  );
  return routeur;
};

export { ressourceResultatsDeTest };
