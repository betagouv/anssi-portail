import { Request, Response, Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ResultatRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const ressourceInformationsCreationCompte = ({
  adaptateurJWT,
  adaptateurRechercheEntreprise,
  adaptateurProfilAnssi,
}: ConfigurationServeur) => {
  const routeur = Router();

  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const { token } = requete.query;
      if (!token) reponse.sendStatus(HttpStatusCode.Unauthorized);
      try {
        const informationsUtilisateur = adaptateurJWT.decode(token as string);

        let organisation: ResultatRechercheEntreprise | undefined;

        const profilAnssi = await adaptateurProfilAnssi.recupere(informationsUtilisateur.email);

        // eslint-disable-next-line no-console
        console.log(`INFO CREATION COMPTE avec le SIRET récupéré par ProConnect: ${informationsUtilisateur.siret}`);

        if (!profilAnssi && informationsUtilisateur.siret) {
          organisation = await adaptateurRechercheEntreprise.rechercheOrganisation(informationsUtilisateur.siret, null);
          // eslint-disable-next-line no-console
          console.log(`INFO CREATION COMPTE organisation retrouvée via API recherche: ${JSON.stringify(organisation)}`);
        }

        reponse.send({
          email: informationsUtilisateur.email,
          prenom: informationsUtilisateur.prenom,
          nom: informationsUtilisateur.nom,
          ...(organisation && {
            organisation: {
              departement: organisation.departement,
              nom: organisation.nom,
              siret: organisation.siret,
            },
          }),
          ...profilAnssi,
          domainesSpecialite: profilAnssi?.domainesSpecialite,
        });
      } catch {
        reponse.sendStatus(HttpStatusCode.Unauthorized);
      }
    })
  );
  return routeur;
};

export { ressourceInformationsCreationCompte };
