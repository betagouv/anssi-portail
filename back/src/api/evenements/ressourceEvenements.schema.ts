import z from 'zod';

export const schémaCorpsCampagneDeSensibilisationTéléchargée = z.strictObject({
  avecLogo: z.boolean(),
});

export const schémaCorpsPssiTéléchargée = z.strictObject({});
