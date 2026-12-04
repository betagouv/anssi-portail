import { MIMEType } from 'node:util';
import { flattenError, type ZodType } from 'zod';

import { AvisUtilisateurDonne } from '@bus/evenements/avisUtilisateurDonne.js';
import { RetourExperienceDonne } from '@bus/evenements/retourExperienceDonne.js';

import type { ConfigurationServeur } from '../configurationServeur.js';
import { schemaAbonnementInfolettre } from '../ressourceAbonnementInfolettre.schema.js';
import { schemaRessourceAvisUtilisateur } from '../ressourceAvisUtilisateur.schema.js';
import { schemaRessourceRetoursExperience } from '../ressourceRetoursExperience.schema.js';

export const cheminsPublications = ['/api/abonnement-infolettre', '/api/avis-utilisateur', '/api/retours-experience'];

const tailleMaxDuCorps = 100 * 1024;
const litCorpsJSON = async (requête: Request): Promise<{ corps: unknown } | { erreur: Response }> => {
  const type = requête.headers.get('content-type');
  if (!type || !requête.body) return { corps: {} };

  try {
    const mime = new MIMEType(type);
    if (mime.essence !== 'application/json') return { corps: {} };
    const charset = mime.params.get('charset') ?? 'utf-8';
    const encodage = requête.headers.get('content-encoding')?.toLowerCase() ?? 'identity';
    if (!/^utf-/iu.test(charset) || !['identity', 'gzip', 'deflate', 'br'].includes(encodage)) {
      return { erreur: new Response('Unsupported Media Type', { status: 415 }) };
    }

    // Node prend en charge Brotli au-delà des formats déclarés dans les types DOM.
    const Décompresseur = DecompressionStream as new (format: 'gzip' | 'deflate' | 'brotli') => DecompressionStream;
    const flux =
      encodage === 'identity'
        ? requête.body
        : requête.body.pipeThrough(new Décompresseur(encodage === 'br' ? 'brotli' : (encodage as 'gzip' | 'deflate')));
    const décodeur = new TextDecoder(charset);
    let taille = 0;
    let texte = '';
    for await (const bloc of flux.values({ preventCancel: true })) {
      taille += bloc.byteLength;
      if (taille > tailleMaxDuCorps) return { erreur: new Response('Payload Too Large', { status: 413 }) };
      texte += décodeur.decode(bloc, { stream: true });
    }
    texte += décodeur.decode();
    return { corps: texte ? JSON.parse(texte) : {} };
  } catch {
    return { erreur: new Response('Bad Request', { status: 400 }) };
  }
};

const publieAprèsValidation =
  <T, Paramètres extends unknown[]>(
    schéma: ZodType<T>,
    publie: (données: T, ...paramètres: Paramètres) => Promise<void>
  ) =>
  async (requête: Request, ...paramètres: Paramètres) => {
    const lecture = await litCorpsJSON(requête);
    if ('erreur' in lecture) return lecture.erreur;
    const résultat = schéma.safeParse(lecture.corps);
    if (!résultat.success) return Response.json(flattenError(résultat.error), { status: 400 });

    await publie(résultat.data, ...paramètres);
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
