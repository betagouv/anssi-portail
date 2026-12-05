import * as z from 'zod';

export const schemaPostRéponsesVraiFaux = z.strictObject({
  idQuestion: z.string().max(100),
  réponseUtilisateur: z.boolean(),
  idCorrélation: z.uuidv7(),
  score: z.string().max(3),
});

export type RéponseVraiFaux = z.output<typeof schemaPostRéponsesVraiFaux>;
