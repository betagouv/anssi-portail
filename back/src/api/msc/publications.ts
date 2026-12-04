import type { ZodType } from 'zod';

import { AvisUtilisateurDonne } from '@bus/evenements/avisUtilisateurDonne.js';
import { RetourExperienceDonne } from '@bus/evenements/retourExperienceDonne.js';

import type { ConfigurationServeur } from '../configurationServeur.js';
import { schemaAbonnementInfolettre } from '../ressourceAbonnementInfolettre.schema.js';
import { schemaRessourceAvisUtilisateur } from '../ressourceAvisUtilisateur.schema.js';
import { schemaRessourceRetoursExperience } from '../ressourceRetoursExperience.schema.js';
import { valideLeCorpsJSON } from './corpsJson.js';

export const cheminsPublications = ['/api/abonnement-infolettre', '/api/avis-utilisateur', '/api/retours-experience'];

const publieAprèsValidation =
  <T, Paramètres extends unknown[]>(
    schéma: ZodType<T>,
    publie: (données: T, ...paramètres: Paramètres) => Promise<void>
  ) =>
  async (requête: Request, ...paramètres: Paramètres) => {
    const résultat = await valideLeCorpsJSON(requête, schéma);
    if ('erreur' in résultat) return résultat.erreur;

    await publie(résultat.données, ...paramètres);
    return new Response('Created', { status: 201 });
  };

export const publications = ({ adaptateurEmail, busEvenements, messagerieInstantanee }: ConfigurationServeur) => ({
  abonnementInfolettre: publieAprèsValidation(schemaAbonnementInfolettre, async ({ email }) => {
    await adaptateurEmail.inscrisAInfolettre(email);
  }),
  avisUtilisateur: publieAprèsValidation(
    schemaRessourceAvisUtilisateur,
    async ({ niveauDeSatisfaction, commentaire, emailDeContact }, pageSource: string | undefined) => {
      await messagerieInstantanee.notifieUnAvisUtilisateur({
        niveauDeSatisfaction,
        commentaire,
        emailDeContact,
        pageSource,
      });
      await busEvenements.publie(new AvisUtilisateurDonne({ niveauDeSatisfaction, emailDeContact }));
    }
  ),
  retourExpérience: publieAprèsValidation(
    schemaRessourceRetoursExperience,
    async ({ raison, emailDeContact, precision }) => {
      await messagerieInstantanee.notifieUnRetourExperience({ raison, emailDeContact, precision });
      await busEvenements.publie(new RetourExperienceDonne({ raison, emailDeContact }));
    }
  ),
});
