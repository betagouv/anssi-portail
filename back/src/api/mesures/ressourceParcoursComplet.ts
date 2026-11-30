import { Router } from 'express';

import { Utilisateur } from '@metier/utilisateur.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { corpsVide, valideCorpsRequete } from '../zod.js';

export const ressourceParcoursComplet = ({
  middleware,
  entrepôtModule,
  entrepotUtilisateur,
  adaptateurHachage,
}: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '',
    middleware.verifieJWT,
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(corpsVide),
    async (requete, reponse) => {
      const utilisateur = requete.utilisateur as Utilisateur;
      const modules = await entrepôtModule.tous();
      const modulesParcoursComplet = modules
        .toSorted((a, b) => a.id - b.id)
        .map((module) => ({
          ...module,
          nombreMesuresTotal: module.nombreDeMesures(),
          cibleBadge: module.cibleDéblocageBadgeCyberdépart(),
          nombreMesuresPrisesEnCompte: utilisateur.nombreDeMesuresPrisesEnCompte(module),
          mesures: module.mesures
            .map((mesure) => ({
              ...mesure,
              estPriseEnCompte: utilisateur.estPriseEnCompte(mesure),
            }))
            .toSorted((m1, m2) => m1.ordre - m2.ordre),
        }));
      reponse.send({
        modules: modulesParcoursComplet,
      });
    }
  );

  return routeur;
};
