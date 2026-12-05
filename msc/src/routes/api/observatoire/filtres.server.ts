import { schemas } from '#server/http/schemas';
import { TYPES_ORGANISATION } from '#server/metier/observatoire';
import * as z from 'zod';

export const schemaFiltres = z.strictObject({
  region: schemas.geographie.region().optional(),
  departement: schemas.geographie.departement().optional(),
  secteurActivite: schemas.organisation.secteur().optional(),
  typesOrganisation: z
    .string()
    .transform((types) => types.split(','))
    .pipe(z.array(z.enum(TYPES_ORGANISATION)))
    .optional(),
});
