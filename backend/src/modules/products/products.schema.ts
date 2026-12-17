import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(1),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  category: z.string().min(1),
  // Accept both absolute URLs (uploads) and local paths (e.g. /products/foo.jpg).
  image_url: z.string().min(1).optional(),
  brand: z.string().optional(),
  compare_at_price: z.number().nonnegative().nullable().optional(),
});

export const setRecommendedSchema = z.object({
  productIds: z.array(z.string().uuid()).max(48),
});

export const categoryAvailabilitySchema = z.object({
  groups: z
    .record(z.string().max(100), z.array(z.string().max(200)).max(100))
    .refine((groups) => Object.keys(groups).length <= 50, 'Too many groups'),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
