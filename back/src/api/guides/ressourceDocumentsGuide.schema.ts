import * as z from 'zod';

export const schemaAjoutDocumentGuide = z
  .object({
    body: z.strictObject({
      libelleDuLien: z.string().max(1024, 'Le libellé du lien ne peut pas dépasser 1024 caractères'),
      genereVisuel: z.enum(['true', 'false']).optional(),
    }),
    file: z.object({ originalname: z.string(), mimetype: z.string() }),
  })
  .superRefine(({ body: { genereVisuel }, file: fichier }, ctx) => {
    if (fichier.originalname.length > 256) {
      ctx.addIssue({
        code: 'custom',
        path: ['file', 'originalname'],
        message: "Le nom de fichier n'est pas valide.",
      });
    }

    if (genereVisuel === 'true' && fichier?.mimetype !== 'application/pdf') {
      ctx.addIssue({
        code: 'invalid_value',
        message: 'Le fichier doit être un PDF si vous voulez générer un visuel',
        path: ['libelleDuLien', 'document-guide'],
        values: [genereVisuel, fichier?.mimetype],
      });
    }
  });
