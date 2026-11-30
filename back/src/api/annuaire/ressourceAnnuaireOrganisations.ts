import cors from 'cors';
import { Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ConfigurationServeur } from '../configurationServeur.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { valideRequete } from '../zod.js';
import { schemaRessourceAnnuaireOrganisations } from './ressourceAnnuaireOrganisations.schema.js';

const ressourceAnnuaireOrganisations = ({ adaptateurRechercheEntreprise }: ConfigurationServeur): Router => {
  const routeur = Router();
  routeur.get(
    '/',
    cors(),
    valideRequete(schemaRessourceAnnuaireOrganisations),
    filetRouteAsynchrone(async (requete, reponse) => {
      const recherche = requete.query.recherche ? requete.query.recherche.toString() : '';
      const departement = requete.query.departement ? requete.query.departement.toString() : null;
      const suggestions = await adaptateurRechercheEntreprise.rechercheOrganisations(recherche, departement);
      reponse.status(HttpStatusCode.Ok).json({ suggestions });
    })
  );
  return routeur;
};
export { ressourceAnnuaireOrganisations };
