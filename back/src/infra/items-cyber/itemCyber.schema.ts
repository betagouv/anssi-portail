import { z } from 'zod';

import { ItemCyber } from '@metier/items-cyber/itemCyber.js';

export const schémaDonnéesItemCyber = z.strictObject({
  nom: z.string(),
  besoins: z.array(z.enum(['ETRE_SENSIBILISE', 'SE_FORMER', 'SECURISER', 'REAGIR'])),
  titreHtml: z.string(),
  description: z.string(),
  illustration: z.string(),
  sources: z.array(z.string()).optional(),
  tagsSpecifiques: z.array(z.string()).optional(),
  droitsAcces: z.array(z.enum(['ACCES_LIBRE', 'ENTITES_PUBLIQUES', 'REGULES_NIS2'])),
  modifiéLe: z.iso.date(),
  lienInterne: z.string().optional(),
  lienExterne: z.string().optional(),
  metaDescription: z.string().optional(),
  contenuHtml: z.string().optional(),
  cibleHtml: z.string().optional(),
  liens: z
    .array(
      z.strictObject({
        catégorie: z.enum(['accompagnement', 'commencer']),
        titre: z.string(),
        lien: z.string(),
        illustration: z.string(),
        video: z.boolean().optional(),
      })
    )
    .optional(),
}) satisfies z.ZodType<Omit<ItemCyber, 'id' | 'type' | 'typologie'>>;
