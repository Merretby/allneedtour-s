import { z } from 'zod';

const brandName = z.string().trim().min(2, 'Le nom de la marque est trop court.').max(80);

export const addBrandSchema = z.object({ name: brandName }).strict();

export const updateBrandSchema = z
  .object({ name: brandName.optional(), visible: z.boolean().optional() })
  .strict()
  .refine((input) => input.name !== undefined || input.visible !== undefined, 'Rien à modifier');

export const brandIdParamsSchema = z.object({ id: z.string().uuid() });

export type AddBrandInput = z.infer<typeof addBrandSchema>;
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
