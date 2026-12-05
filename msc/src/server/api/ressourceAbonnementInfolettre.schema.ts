import { z } from 'zod';

import { schemas } from '../http/schemas.js';

export const schemaAbonnementInfolettre = z.strictObject({
  email: schemas.internet.adresseEmail(),
});
