import { schemas } from '#server/http/schemas';
import z from 'zod';

export const schemaRessourceAnnuaireOrganisations = z.object({
  recherche: z
    .string()
    .nonempty('Le terme de recherche ne peut pas être vide')
    .max(1024, 'La recherche ne peut pas dépasser 1024 caractères'),
  departement: schemas.geographie.departement().optional(),
});
