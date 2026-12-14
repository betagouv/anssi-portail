import { z } from 'zod';

import { idsMails, NOMBRE_DE_MAILS_HAMEÇONNAGE } from '@metier/mini-tests/hameconnage/hameconnage.js';

export const schémaPostRéponsesHameçonnage = z.strictObject({
  idCorrélation: z.uuidv7(),
  idMail: z.enum(idsMails),
  réponse: z.enum(['bonne', 'mauvaise']),
  numéroRéponse: z.number().int().min(1).max(NOMBRE_DE_MAILS_HAMEÇONNAGE),
  score: z.string().max(3),
});
