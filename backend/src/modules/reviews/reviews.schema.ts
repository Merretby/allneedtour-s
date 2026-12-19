import { z } from 'zod';

export const saveReviewSchema = z
  .object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(10, 'Votre avis doit faire au moins 10 caractères.').max(600),
  })
  .strict();

export const moderateReviewSchema = z.object({ approved: z.boolean() }).strict();

export const reviewIdParamsSchema = z.object({ id: z.string().uuid() });

export type SaveReviewInput = z.infer<typeof saveReviewSchema>;
