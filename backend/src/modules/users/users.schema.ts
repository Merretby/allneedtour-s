import { z } from 'zod';

/**
 * The only fields a user (or an admin) may change through PATCH /users/:id.
 * `.strict()` rejects anything else, such as `role` or `password_hash`.
 */
export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.string().trim().toLowerCase().email().max(254).optional(),
    // Empty is allowed: customers may have no phone number on file.
    phone: z.union([z.string().trim().min(6).max(30), z.literal('')]).optional(),
  })
  .strict();

export const userIdParamsSchema = z.object({ id: z.string().uuid() });

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
