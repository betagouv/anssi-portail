import z from 'zod';

export const schémaCorpsRessourceÉvènements = z.strictObject({
  avecLogo: z.boolean(),
});

export const schémaParamètreRessourceÉvènements = z.strictObject({
  evenement: z.enum(['campagne-de-sensibilisation-telechargee']),
});
