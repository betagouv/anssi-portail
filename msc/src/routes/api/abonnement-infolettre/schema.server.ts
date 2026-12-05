import { schemas } from '#server/http/schemas';
import { z } from 'zod';

export const schemaAbonnementInfolettre = z.strictObject({
  email: schemas.internet.adresseEmail(),
});
