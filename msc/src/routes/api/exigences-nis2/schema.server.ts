import { referentiels } from '#server/metier/nis2/exigence';
import z from 'zod';

export const schemaRessourceExigencesNis2 = z.object({
  query: z.object({
    source: z.enum(referentiels, 'Les paramètres doivent être des chaînes de caractères').or(z.string('')).optional(),
    cible: z.enum(referentiels, 'Les paramètres doivent être des chaînes de caractères').or(z.string('')).optional(),
    langue: z.string().length(2, 'La langue doit être une chaîne de 2 caractères').optional(),
  }),
});
