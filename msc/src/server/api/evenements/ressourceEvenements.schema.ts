import z from 'zod';

export const schémaCorpsRessourceÉvènements = z.strictObject({
  avecLogo: z.boolean(),
});
