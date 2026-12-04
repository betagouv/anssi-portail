import { decode } from 'html-entities';

import { estCodeDepartement } from '@metier/referentielDepartements.js';
import { Organisation, Utilisateur } from '@metier/utilisateur.js';

export const chargeProfil = async (utilisateurConnecte: Utilisateur | undefined, connexionAvecMFA?: boolean) => {
  let organisation: Organisation | undefined;
  try {
    organisation = await utilisateurConnecte?.organisation();
  } catch {
    organisation = undefined;
  }

  const codeDepartement = estCodeDepartement(organisation?.departement) ? organisation.departement : undefined;

  const codeRegion = await utilisateurConnecte?.codeRegion();

  return {
    email: utilisateurConnecte?.email,
    nom: utilisateurConnecte?.nom,
    prenom: utilisateurConnecte?.prenom,
    siret: decode(organisation?.siret),
    estAgentAnssi: await utilisateurConnecte?.estAgentAnssi(),
    idListeFavoris: utilisateurConnecte?.idListeFavoris,
    codeDepartement,
    codeRegion,
    codeActivite: organisation?.codeActivite,
    parcoursSecurisation: utilisateurConnecte
      ? {
          parcoursActuel: utilisateurConnecte.parcoursActuel(),
        }
      : undefined,
    peutGererLesGuides: (connexionAvecMFA && utilisateurConnecte?.peutManipulerLesDocumentsDUnGuide()) ?? false,
    idDernièreMesurePriseEnCompte: utilisateurConnecte?.mesuresPrisesEnCompte.at(-1)?.id,
  };
};
