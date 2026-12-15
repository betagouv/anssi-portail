import z from 'zod';

import { miniTest } from '@metier/mini-tests/mini-test.js';

export const schemaParametresRessourceResultatMiniTest = z.strictObject({
  typeTest: z.enum(miniTest),
  id: z.string(),
});
