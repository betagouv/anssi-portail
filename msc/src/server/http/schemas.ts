import z from 'zod';

import { adaptateurEnvironnement } from '../infra/adaptateurEnvironnement.js';
import { codeDepartement } from '../metier/referentielDepartements.js';
import { codesRégion } from '../metier/referentielRegions.js';
import { codesSecteur } from '../metier/referentielSecteurs.js';
import { codesTranchesEffectif } from '../metier/referentielTranchesEffectifEtablissement.js';
import { valideSiret } from '../metier/valideSiret.js';

export const schemas = {
  organisation: {
    siret: (erreur = 'Veuillez saisir un SIRET valide.') =>
      z
        .string(erreur)
        .length(14, erreur)
        .refine((v) => valideSiret(adaptateurEnvironnement, v), erreur),
    raisonSociale: (erreur = 'Veuillez saisir une raison sociale valide.') =>
      z.string(erreur).max(1024, erreur).nonempty(erreur),
    secteur: (erreur = 'Veuillez saisir un secteur valide.') => z.enum(codesSecteur, erreur),
    taille: (erreur = "Veuillez saisir une taille d'organisation valide.") => z.enum(codesTranchesEffectif, erreur),
  },
  geographie: {
    departement: (erreur = 'Veuillez saisir un département valide.') => z.enum(codeDepartement, erreur),
    region: (erreur = 'Veuillez saisir un code région valide.') => z.enum(codesRégion, erreur),
  },
  internet: {
    adresseEmail: (erreur = 'Veuillez saisir un email valide.') => z.email(erreur).nonempty(erreur),
  },
  communication: {
    numeroTelephone: (erreur = 'Veuillez saisir un numéro de téléphone valide.') =>
      z.string(erreur).regex(/^0\d{9}$/, erreur),
  },
} as const;
