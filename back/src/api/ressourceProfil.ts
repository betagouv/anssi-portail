import { Request, Response, Router } from 'express';
import { decode } from 'html-entities';

import { estCodeDepartement } from '@metier/referentielDepartements.js';
import { estCodeSecteur } from '@metier/referentielSecteurs.js';
import { Organisation, Utilisateur } from '@metier/utilisateur.js';

import { ConfigurationServeur } from './configurationServeur.js';
import { filetRouteAsynchrone } from './middlewares/middleware.js';
import { corpsVide, valideCorpsRequete } from './zod.js';

const ressourceProfil = ({ entrepotUtilisateur, middleware, adaptateurHachage }: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '/',
    middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage),
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete: Request, reponse: Response) => {
      const utilisateurConnecte = requete.utilisateur as Utilisateur | undefined;
      let organisation: Organisation | undefined;
      try {
        organisation = await utilisateurConnecte?.organisation();
      } catch {
        organisation = undefined;
      }

      const codeDepartement = estCodeDepartement(organisation?.departement) ? organisation.departement : undefined;

      const codeRegion = await utilisateurConnecte?.codeRegion();

      reponse.send({
        email: utilisateurConnecte?.email,
        nom: utilisateurConnecte?.nom,
        prenom: utilisateurConnecte?.prenom,
        siret: decode(organisation?.siret),
        estAgentAnssi: await utilisateurConnecte?.estAgentAnssi(),
        idListeFavoris: utilisateurConnecte?.idListeFavoris,
        codeDepartement,
        codeRegion,
        codeActivite: organisation?.codeActivite,
        nomOrganisation: organisation?.nom || undefined,
        codeSecteur: estCodeSecteur(organisation?.codeSecteur) ? organisation.codeSecteur : undefined,
        parcoursSecurisation: utilisateurConnecte
          ? {
              parcoursActuel: utilisateurConnecte.parcoursActuel(),
            }
          : undefined,
        peutGererLesGuides:
          (requete.session?.connexionAvecMFA && utilisateurConnecte?.peutManipulerLesDocumentsDUnGuide()) ?? false,
        idDernièreMesurePriseEnCompte: utilisateurConnecte?.mesuresPrisesEnCompte.at(-1)?.id,
      });
    })
  );
  return routeur;
};

export { ressourceProfil };
